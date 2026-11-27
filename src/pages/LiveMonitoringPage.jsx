import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { fetchCameras } from '../services/cameraService.js';
import {
  fetchLiveMonitoringStats,
  uploadTrafficVideo,
} from '../services/trafficService.js';
import CameraSelector from '../components/traffic/CameraSelector.jsx';
import VideoUploadPanel from '../components/traffic/VideoUploadPanel.jsx';
import VideoStreamViewport from '../components/traffic/VideoStreamViewport.jsx';
import DetectionStatsPanel from '../components/traffic/DetectionStatsPanel.jsx';
import ProcessingJobPanel from '../components/traffic/ProcessingJobPanel.jsx';

export default function LiveMonitoringPage() {
  const { backendStatus } = useOutletContext();
  const [cameras, setCameras] = useState([]);
  const [selectedCameraId, setSelectedCameraId] = useState('');
  const [liveStats, setLiveStats] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [jobInfo, setJobInfo] = useState(null);

  useEffect(() => {
    fetchCameras().then((res) => {
      setCameras(res.cameras);
      if (res.cameras.length > 0) {
        setSelectedCameraId(res.cameras[0].id);
      }
    });
  }, []);

  useEffect(() => {
    if (!selectedCameraId) return;
    fetchLiveMonitoringStats(selectedCameraId).then((res) => {
      setLiveStats(res.connected ? res.data : null);
    });
  }, [selectedCameraId, backendStatus.connected]);

  const handleVideoUpload = async (cameraId, file) => {
    setUploading(true);
    try {
      const res = await uploadTrafficVideo(cameraId, file);
      setJobInfo({
        jobId: res.data?.job_id || 'QUEUED',
        status: res.data?.status || 'Processing via YOLO11n + ByteTrack',
        updatedAt: new Date().toISOString(),
      });
      setUploading(false);
      return {
        success: true,
        message: `Uploaded "${file.name}" to FastAPI inference queue (Job ${res.data?.job_id || 'assigned'}).`,
      };
    } catch (err) {
      setJobInfo({
        jobId: 'Not Queued',
        status: 'Upload blocked — FastAPI backend unreachable',
        updatedAt: new Date().toISOString(),
      });
      setUploading(false);
      return {
        success: false,
        message: `Cannot queue "${file.name}": ${err.message}. Start the Python FastAPI server to process video with YOLO11n + ByteTrack.`,
      };
    }
  };

  const selectedCamera = cameras.find((c) => c.id === selectedCameraId) || cameras[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-display font-semibold text-slate-100 tracking-tight">
          Live Traffic Monitoring & Video Inference
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          FastAPI MJPEG annotated stream viewport and YOLO11n + ByteTrack video upload queue
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 space-y-5">
          <VideoStreamViewport
            camera={selectedCamera}
            backendConnected={backendStatus.connected}
          />
          <DetectionStatsPanel
            liveStats={liveStats}
            backendConnected={backendStatus.connected}
          />
          <ProcessingJobPanel
            jobInfo={jobInfo}
            backendConnected={backendStatus.connected}
          />
        </div>

        <div className="xl:col-span-4 space-y-5">
          <CameraSelector
            cameras={cameras}
            selectedId={selectedCameraId}
            onSelect={setSelectedCameraId}
          />
          <VideoUploadPanel
            cameraId={selectedCameraId || 'CAM-AS-01'}
            onUpload={handleVideoUpload}
            uploading={uploading}
          />
        </div>
      </div>
    </div>
  );
}
