import { useEffect, useMemo, useState } from 'react';
import { Plus, Camera } from 'lucide-react';
import {
  createCamera,
  deleteCamera,
  fetchCameras,
  updateCamera,
} from '../services/cameraService.js';
import CameraTable from '../components/cameras/CameraTable.jsx';
import CameraFormModal from '../components/cameras/CameraFormModal.jsx';
import DeleteCameraModal from '../components/cameras/DeleteCameraModal.jsx';
import DataSourceTag from '../components/common/DataSourceTag.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

export default function CameraManagementPage() {
  const [cameras, setCameras] = useState([]);
  const [isDemo, setIsDemo] = useState(true);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [formOpen, setFormOpen] = useState(false);
  const [editingCamera, setEditingCamera] = useState(null);
  const [deletingCamera, setDeletingCamera] = useState(null);
  const [bannerMessage, setBannerMessage] = useState('');

  const loadCameras = async () => {
    setLoading(true);
    const res = await fetchCameras();
    setCameras(res.cameras);
    setIsDemo(res.isDemo);
    setLoading(false);
  };

  useEffect(() => {
    loadCameras();
  }, []);

  const filteredCameras = useMemo(() => {
    if (statusFilter === 'All') return cameras;
    return cameras.filter((c) => c.status === statusFilter);
  }, [cameras, statusFilter]);

  const handleSave = async (payload) => {
    if (editingCamera) {
      const res = await updateCamera(editingCamera.id, payload);
      setCameras((prev) => prev.map((c) => (c.id === editingCamera.id ? res.camera : c)));
      setBannerMessage(
        res.synced
          ? `Camera ${payload.id} updated in FastAPI SQLite database.`
          : `Camera ${payload.id} updated locally (pending FastAPI sync).`
      );
    } else {
      const res = await createCamera(payload);
      setCameras((prev) => [res.camera, ...prev]);
      setBannerMessage(
        res.synced
          ? `Camera ${payload.id} registered in FastAPI SQLite database.`
          : `Camera ${payload.id} added locally (pending FastAPI sync).`
      );
    }
    setFormOpen(false);
    setEditingCamera(null);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingCamera) return;
    const res = await deleteCamera(deletingCamera.id);
    setCameras((prev) => prev.filter((c) => c.id !== deletingCamera.id));
    setBannerMessage(
      res.synced
        ? `Camera ${deletingCamera.id} deleted from FastAPI.`
        : `Camera ${deletingCamera.id} removed locally (pending FastAPI sync).`
    );
    setDeletingCamera(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-display font-semibold text-slate-100 tracking-tight">
              Camera Management
            </h1>
            <DataSourceTag
              type={isDemo ? 'demo' : 'live'}
              label={isDemo ? 'Sample Anna Salai Nodes · Local Sync' : 'FastAPI Camera Registry'}
            />
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Configure roadside RTSP / video ingestion nodes along Anna Salai, Chennai
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingCamera(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-sky-500 text-slate-950 rounded-md hover:bg-sky-400 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Camera</span>
        </button>
      </div>

      {bannerMessage && (
        <div className="px-4 py-2.5 rounded-md bg-sky-950/40 border border-sky-800/60 text-xs text-sky-200 flex items-center justify-between">
          <span>{bannerMessage}</span>
          <button
            type="button"
            onClick={() => setBannerMessage('')}
            className="text-sky-400 hover:text-sky-200 text-[11px] cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 bg-[#0F172A] border border-slate-800 rounded-md">
          {['All', 'Online', 'Maintenance', 'Offline'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <span className="text-xs font-mono text-slate-400 tabular-nums">
          Showing {filteredCameras.length} of {cameras.length} nodes
        </span>
      </div>

      {loading ? (
        <div className="p-8 text-center text-xs text-slate-400 border border-slate-800 rounded-md bg-[#0F172A]">
          Loading camera registry...
        </div>
      ) : filteredCameras.length === 0 ? (
        <EmptyState
          icon={Camera}
          title="No cameras match the selected filter"
          description="Adjust the status filter or register a new traffic camera along Anna Salai."
          actionLabel="Register Camera"
          onAction={() => {
            setEditingCamera(null);
            setFormOpen(true);
          }}
        />
      ) : (
        <CameraTable
          cameras={filteredCameras}
          onEdit={(cam) => {
            setEditingCamera(cam);
            setFormOpen(true);
          }}
          onDelete={(cam) => setDeletingCamera(cam)}
        />
      )}

      <CameraFormModal
        open={formOpen}
        initialCamera={editingCamera}
        existingIds={cameras.map((c) => c.id)}
        onSave={handleSave}
        onClose={() => {
          setFormOpen(false);
          setEditingCamera(null);
        }}
      />

      <DeleteCameraModal
        camera={deletingCamera}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingCamera(null)}
      />
    </div>
  );
}
