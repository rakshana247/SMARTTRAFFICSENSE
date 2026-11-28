from threading import Lock
from collections import defaultdict, deque

lock = Lock()
latest_frames = {}       # camera_id -> JPEG bytes
job_state = {}           # job_id -> dict
latest_counts = defaultdict(dict)
frame_events = defaultdict(lambda: deque(maxlen=120))
active_jobs = set()