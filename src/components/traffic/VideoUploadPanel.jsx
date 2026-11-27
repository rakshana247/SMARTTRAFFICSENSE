import { useRef, useState } from 'react';
import { Upload, FileVideo, AlertCircle, CheckCircle2 } from 'lucide-react';
import SectionHeader from '../common/SectionHeader.jsx';
import { formatFileSize } from '../../utils/formatters.js';

const ALLOWED_TYPES = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'];
const MAX_FILE_BYTES = 250 * 1024 * 1024; // 250 MB

export default function VideoUploadPanel({ cameraId, onUpload, uploading }) {
  const inputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [validationError, setValidationError] = useState('');
  const [uploadResult, setUploadResult] = useState(null);

  const handleFileChange = (e) => {
    setValidationError('');
    setUploadResult(null);
    const file = e.target.files?.[0];
    if (!file) {
      setSelectedFile(null);
      return;
    }

    const extValid = /\.(mp4|mov|avi|mkv)$/i.test(file.name);
    if (!ALLOWED_TYPES.includes(file.type) && !extValid) {
      setValidationError('Unsupported video format. Please select an MP4, MOV, AVI, or MKV file.');
      setSelectedFile(null);
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setValidationError('File exceeds 250 MB maximum upload limit.');
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setValidationError('Select a traffic video file before submitting to FastAPI.');
      return;
    }
    setValidationError('');
    const result = await onUpload(cameraId, selectedFile);
    setUploadResult(result);
  };

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 space-y-4">
      <SectionHeader
        title="Video Upload for Inference"
        subtitle="Submit recorded corridor footage to FastAPI YOLO11n + ByteTrack pipeline"
        sourceType="pending"
        sourceLabel="POST /api/traffic/upload"
      />

      <form onSubmit={handleSubmit} className="space-y-3">
        <div
          onClick={() => inputRef.current?.click()}
          className="border border-dashed border-slate-700 hover:border-sky-500/60 bg-[#0B1220] rounded-md p-5 text-center cursor-pointer transition-colors"
        >
          <input
            ref={inputRef}
            type="file"
            accept=".mp4,.mov,.avi,.mkv,video/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <Upload className="w-5 h-5 text-sky-400 mx-auto mb-2" />
          <p className="text-xs font-medium text-slate-200">
            Click to select traffic video (.mp4, .mov, .avi, .mkv)
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Target node: <span className="font-mono text-slate-300">{cameraId}</span> · Max 250 MB
          </p>
        </div>

        {selectedFile && (
          <div className="flex items-center justify-between gap-3 px-3 py-2 bg-[#070D19] border border-slate-800 rounded-md text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <FileVideo className="w-4 h-4 text-sky-400 shrink-0" />
              <span className="text-slate-200 truncate">{selectedFile.name}</span>
            </div>
            <span className="font-mono text-slate-400 shrink-0">
              {formatFileSize(selectedFile.size)}
            </span>
          </div>
        )}

        {validationError && (
          <div className="flex items-start gap-2 px-3 py-2 bg-red-950/40 border border-red-900/60 rounded-md text-xs text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{validationError}</span>
          </div>
        )}

        {uploadResult && (
          <div
            className={`flex items-start gap-2 px-3 py-2 rounded-md border text-xs ${
              uploadResult.success
                ? 'bg-emerald-950/40 border-emerald-900/60 text-emerald-300'
                : 'bg-amber-950/40 border-amber-900/60 text-amber-300'
            }`}
          >
            {uploadResult.success ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{uploadResult.message}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={uploading}
          className="w-full py-2 px-4 rounded-md bg-sky-500 text-slate-950 text-xs font-semibold hover:bg-sky-400 disabled:opacity-50 transition-colors cursor-pointer"
        >
          {uploading ? 'Uploading to FastAPI...' : 'Queue Video for YOLO11n Processing'}
        </button>
      </form>
    </div>
  );
}
