import { useEffect, useState } from 'react';
import { VideoOff, RefreshCw, Terminal } from 'lucide-react';
import SectionHeader from '../common/SectionHeader.jsx';
import { getMjpegStreamUrl } from '../../services/trafficService.js';

export default function VideoStreamViewport({ camera, backendConnected }) {
  const [streamError, setStreamError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const streamUrl = camera ? getMjpegStreamUrl(camera.id) : '';

  useEffect(() => {
    setStreamError(false);
  }, [camera?.id, backendConnected]);

  const showLiveImg = backendConnected && !streamError && camera?.status === 'Online';

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 flex flex-col">
      <SectionHeader
        title="Live Annotated Video Viewport"
        subtitle={
          camera
            ? `${camera.id} · ${camera.name}`
            : 'Select a camera node to bind MJPEG stream'
        }
        sourceType={showLiveImg ? 'live' : 'pending'}
        sourceLabel={showLiveImg ? 'MJPEG Stream Active' : 'Awaiting FastAPI MJPEG Stream'}
        rightSlot={
          <button
            type="button"
            onClick={() => {
              setStreamError(false);
              setRetryKey((k) => k + 1);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 border border-slate-700 rounded-md hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reconnect Stream</span>
          </button>
        }
      />

      <div className="mt-4 relative aspect-video w-full rounded-md overflow-hidden border border-slate-800 bg-[#050912] flex items-center justify-center">
        {showLiveImg ? (
          <img
            key={`${camera.id}-${retryKey}`}
            src={`${streamUrl}?t=${retryKey}`}
            alt={`Annotated live stream from ${camera.name}`}
            onError={() => setStreamError(true)}
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="max-w-lg px-6 py-8 text-center space-y-3">
            <div className="w-11 h-11 rounded-md bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 mx-auto">
              <VideoOff className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-200">
                FastAPI MJPEG Annotated Stream Not Connected
              </h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                This viewport is pre-configured to render real-time OpenCV + YOLO11n + ByteTrack
                annotated frames directly from the Python backend. Browser-side YOLO simulation is
                intentionally disabled to avoid presenting fabricated detections.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-[#0B1220] border border-slate-800 text-[11px] font-mono text-sky-400">
              <Terminal className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate max-w-xs sm:max-w-md">{streamUrl}</span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
        <span>Pipeline: YOLO11n + ByteTrack + OpenCV MJPEG</span>
        <span>
          Camera State: {camera?.status || 'Unknown'} · Location: {camera?.location || 'Chennai'}
        </span>
      </div>
    </div>
  );
}
