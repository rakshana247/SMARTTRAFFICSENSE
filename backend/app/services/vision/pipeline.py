
import time
import threading
from pathlib import Path
from collections import deque
from statistics import median

import cv2
from sqlalchemy.orm import Session
from ultralytics import YOLO

from app.config import settings
from app.database import SessionLocal
from app.models import VideoJob, TrafficMetric
from app.services.state import (
    lock,
    latest_frames,
    job_state,
    latest_counts,
    active_jobs,
)
from app.services.vision.congestion import estimate_congestion


# COCO vehicle classes supported by YOLO.
# Auto-rickshaws are not a separate COCO class.
CLASS_MAP = {
    2: "cars",
    3: "motorcycles",
    5: "buses",
    7: "trucks",
}

VEHICLE_TYPES = ("cars", "motorcycles", "buses", "trucks")

_model = None
_model_lock = threading.Lock()


def get_model():
    global _model

    with _model_lock:
        if _model is None:
            _model = YOLO(settings.yolo_model)

        return _model


def run_job(job_id: int, camera_id: int | None, source_path: str):
    db: Session = SessionLocal()
    cap = None
    writer = None

    output_path = str(
        Path(settings.processed_dir) / f"job_{job_id}_annotated.mp4"
    )

    try:
        job = db.get(VideoJob, job_id)

        if not job:
            return

        job.status = "PROCESSING"
        db.commit()

        with lock:
            active_jobs.add(job_id)
            job_state[job_id] = {
                "status": "PROCESSING",
                "progress": 0,
                "output": output_path,
            }

        cap = cv2.VideoCapture(source_path)

        if not cap.isOpened():
            raise RuntimeError("OpenCV could not open the uploaded video.")

        fps = cap.get(cv2.CAP_PROP_FPS) or 25.0
        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH) or 640)
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT) or 360)
        frame_total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)

        writer = cv2.VideoWriter(
            output_path,
            cv2.VideoWriter_fourcc(*"mp4v"),
            fps,
            (width, height),
        )

        if not writer.isOpened():
            raise RuntimeError("Could not create the annotated output video.")

        model = get_model()

        frame_index = 0
        sampled = 0

        # Keep track of unique ByteTrack IDs for this video job.
        seen_track_ids = {
            vehicle_type: set()
            for vehicle_type in VEHICLE_TYPES
        }

        # Store recent counts to reduce sudden display fluctuations.
        count_history = {
            vehicle_type: deque(maxlen=5)
            for vehicle_type in VEHICLE_TYPES
        }

        occupancy_history = deque(maxlen=5)

        last_counts = {vehicle_type: 0 for vehicle_type in VEHICLE_TYPES}
        last_raw_counts = last_counts.copy()
        last_unique_counts = last_counts.copy()

        last_annotated = None

        while True:
            ok, frame = cap.read()

            if not ok:
                break

            frame_index += 1

            # Reuse the previous annotated frame on skipped frames.
            # This prevents boxes from disappearing between detections.
            if frame_index % max(settings.frame_skip, 1) != 0:
                writer.write(
                    last_annotated if last_annotated is not None else frame
                )
                continue

            results = model.track(
                frame,
                persist=True,
                tracker="bytetrack.yaml",
                conf=settings.confidence_threshold,
                verbose=False,
            )

            result = results[0]
            boxes = result.boxes
            annotated = result.plot()

            raw_counts = {
                vehicle_type: 0
                for vehicle_type in VEHICLE_TYPES
            }

            # Read vehicle classes and tracking IDs.
            if boxes is not None and boxes.cls is not None:
                classes = boxes.cls.cpu().tolist()

                track_ids = None

                if boxes.id is not None:
                    track_ids = boxes.id.cpu().tolist()

                for index, cls in enumerate(classes):
                    vehicle_type = CLASS_MAP.get(int(cls))

                    if vehicle_type is None:
                        continue

                    raw_counts[vehicle_type] += 1

                    # Count a tracked vehicle only once per job.
                    if track_ids is not None and index < len(track_ids):
                        track_id = int(track_ids[index])
                        seen_track_ids[vehicle_type].add(track_id)

            # Approximate road occupancy using detection bounding boxes.
            occupied = 0.0

            if boxes is not None and boxes.xyxy is not None:
                for xyxy in boxes.xyxy.cpu().tolist():
                    x1, y1, x2, y2 = xyxy

                    occupied += (
                        max(0, x2 - x1) * max(0, y2 - y1)
                    )

            occupancy = min(
                occupied / max(width * height, 1),
                1.0,
            )

            # Smooth visible counts using the median of recent frames.
            for vehicle_type in VEHICLE_TYPES:
                count_history[vehicle_type].append(
                    raw_counts[vehicle_type]
                )

            occupancy_history.append(occupancy)

            smoothed_counts = {
                vehicle_type: int(
                    round(median(count_history[vehicle_type]))
                )
                for vehicle_type in VEHICLE_TYPES
            }

            smoothed_occupancy = median(occupancy_history)

            visible_total = sum(smoothed_counts.values())

            unique_counts = {
                vehicle_type: len(seen_track_ids[vehicle_type])
                for vehicle_type in VEHICLE_TYPES
            }

            unique_total = sum(unique_counts.values())

            congestion = estimate_congestion(
                visible_total,
                smoothed_occupancy,
            )

            last_counts = smoothed_counts.copy()
            last_raw_counts = raw_counts.copy()
            last_unique_counts = unique_counts.copy()

            sampled += 1

            # Save the annotated frame and reuse it for skipped frames.
            last_annotated = annotated.copy()
            writer.write(annotated)

            # Update the live preview and dashboard data.
            ok_jpg, jpg = cv2.imencode(
                ".jpg",
                annotated,
                [int(cv2.IMWRITE_JPEG_QUALITY), 80],
            )

            if ok_jpg and camera_id is not None:
                with lock:
                    latest_frames[camera_id] = jpg.tobytes()

                    latest_counts[camera_id] = {
                        **smoothed_counts,
                        "total": visible_total,
                        "raw_counts": raw_counts,
                        "unique_tracked": unique_counts,
                        "unique_total": unique_total,
                        "congestion": congestion,
                        "occupancy": round(smoothed_occupancy, 4),
                        "job_id": job_id,
                    }

            # Save periodic historical metrics.
            if sampled % 10 == 0:
                metric = TrafficMetric(
                    camera_id=camera_id,
                    job_id=job_id,
                    cars=smoothed_counts["cars"],
                    motorcycles=smoothed_counts["motorcycles"],
                    buses=smoothed_counts["buses"],
                    trucks=smoothed_counts["trucks"],
                    total=visible_total,
                    congestion=congestion,
                    occupancy=smoothed_occupancy,
                )

                db.add(metric)
                db.commit()

            progress = (
                round(frame_index / frame_total * 100, 1)
                if frame_total
                else 0
            )

            with lock:
                job_state[job_id] = {
                    "status": "PROCESSING",
                    "progress": progress,
                    "frame": frame_index,
                    "total_frames": frame_total,
                    "counts": smoothed_counts,
                    "raw_counts": raw_counts,
                    "unique_tracked": unique_counts,
                    "unique_total": unique_total,
                    "congestion": congestion,
                    "output": output_path,
                }

            time.sleep(0.001)

        writer.release()
        writer = None

        job.status = "COMPLETED"
        job.progress = 100
        db.commit()

        with lock:
            job_state[job_id] = {
                "status": "COMPLETED",
                "progress": 100,
                "counts": last_counts,
                "raw_counts": last_raw_counts,
                "unique_tracked": last_unique_counts,
                "unique_total": sum(last_unique_counts.values()),
                "output": output_path,
            }

    except Exception as exc:
        try:
            job = db.get(VideoJob, job_id)

            if job:
                job.status = "FAILED"
                job.error = str(exc)
                db.commit()

        except Exception:
            pass

        with lock:
            job_state[job_id] = {
                "status": "FAILED",
                "error": str(exc),
            }

    finally:
        if cap is not None:
            cap.release()

        if writer is not None:
            writer.release()

        with lock:
            active_jobs.discard(job_id)

        db.close()
