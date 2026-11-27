import SectionHeader from '../common/SectionHeader.jsx';
import { formatTimestamp } from '../../utils/formatters.js';

export default function ProcessingJobPanel({ jobInfo, backendConnected }) {
  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 space-y-3">
      <SectionHeader
        title="Video Processing & Job Status"
        subtitle="Background YOLO11n + ByteTrack queue worker"
        sourceType={backendConnected ? 'live' : 'pending'}
        sourceLabel={backendConnected ? 'FastAPI Worker' : 'Pending Backend Worker'}
      />

      <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
        <div className="p-3 rounded bg-[#0B1220] border border-slate-800/80">
          <dt className="text-slate-400">Current Job ID</dt>
          <dd className="font-mono text-slate-200 mt-1">{jobInfo?.jobId || 'None queued'}</dd>
        </div>
        <div className="p-3 rounded bg-[#0B1220] border border-slate-800/80">
          <dt className="text-slate-400">Job State</dt>
          <dd className="font-medium text-slate-200 mt-1">
            {jobInfo?.status || (backendConnected ? 'Idle · Ready for upload' : 'FastAPI Disconnected')}
          </dd>
        </div>
        <div className="p-3 rounded bg-[#0B1220] border border-slate-800/80">
          <dt className="text-slate-400">Last Update</dt>
          <dd className="font-mono tabular-nums text-slate-300 mt-1">
            {jobInfo?.updatedAt ? formatTimestamp(jobInfo.updatedAt) : '—'}
          </dd>
        </div>
      </dl>
    </div>
  );
}
