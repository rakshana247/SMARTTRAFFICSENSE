import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const EMPTY_FORM = {
  id: '',
  name: '',
  roadName: 'Anna Salai (Mount Road)',
  location: 'Chennai',
  lat: '13.0524',
  lng: '80.2508',
  status: 'Online',
  direction: '',
};

export default function CameraFormModal({ open, initialCamera, existingIds = [], onSave, onClose }) {
  const isEditing = Boolean(initialCamera);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    if (initialCamera) {
      setForm({
        id: initialCamera.id,
        name: initialCamera.name,
        roadName: initialCamera.roadName,
        location: initialCamera.location,
        lat: String(initialCamera.lat),
        lng: String(initialCamera.lng),
        status: initialCamera.status,
        direction: initialCamera.direction || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [open, initialCamera]);

  if (!open) return null;

  const validate = () => {
    const next = {};
    const idTrim = form.id.trim().toUpperCase();
    if (!idTrim) {
      next.id = 'Camera ID is required (e.g., CAM-AS-06).';
    } else if (!/^[A-Z0-9-]+$/.test(idTrim)) {
      next.id = 'Use uppercase letters, numbers, and hyphens only.';
    } else if (!isEditing && existingIds.includes(idTrim)) {
      next.id = 'A camera with this ID already exists.';
    }

    if (!form.name.trim() || form.name.trim().length < 4) {
      next.name = 'Camera name must be at least 4 characters.';
    }
    if (!form.roadName.trim()) {
      next.roadName = 'Road name is required.';
    }
    if (!form.location.trim()) {
      next.location = 'Location description is required.';
    }

    const latNum = Number(form.lat);
    const lngNum = Number(form.lng);
    if (Number.isNaN(latNum) || latNum < -90 || latNum > 90) {
      next.lat = 'Enter a valid latitude (-90 to 90).';
    }
    if (Number.isNaN(lngNum) || lngNum < -180 || lngNum > 180) {
      next.lng = 'Enter a valid longitude (-180 to 180).';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      id: form.id.trim().toUpperCase(),
      name: form.name.trim(),
      roadName: form.roadName.trim(),
      location: form.location.trim(),
      lat: Number(form.lat),
      lng: Number(form.lng),
      status: form.status,
      direction: form.direction.trim() || 'Corridor View',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg bg-[#0F172A] border border-slate-700 rounded-md shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <h3 className="text-sm font-semibold text-slate-100">
            {isEditing ? `Edit Camera · ${initialCamera.id}` : 'Register Traffic Camera'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1 rounded cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Camera ID</label>
              <input
                type="text"
                disabled={isEditing}
                value={form.id}
                onChange={(e) => setForm({ ...form, id: e.target.value })}
                placeholder="CAM-AS-06"
                className="w-full h-9 px-3 bg-[#070D19] border border-slate-700 rounded-md text-slate-100 font-mono disabled:opacity-60 focus:outline-none focus:border-sky-500"
              />
              {errors.id && <p className="text-red-400 text-[11px] mt-1">{errors.id}</p>}
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full h-9 px-3 bg-[#070D19] border border-slate-700 rounded-md text-slate-100 focus:outline-none focus:border-sky-500"
              >
                <option value="Online">Online</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Offline">Offline</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1">Camera Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Anna Salai – Teynampet Signal"
              className="w-full h-9 px-3 bg-[#070D19] border border-slate-700 rounded-md text-slate-100 focus:outline-none focus:border-sky-500"
            />
            {errors.name && <p className="text-red-400 text-[11px] mt-1">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Road Name</label>
              <input
                type="text"
                value={form.roadName}
                onChange={(e) => setForm({ ...form, roadName: e.target.value })}
                className="w-full h-9 px-3 bg-[#070D19] border border-slate-700 rounded-md text-slate-100 focus:outline-none focus:border-sky-500"
              />
              {errors.roadName && <p className="text-red-400 text-[11px] mt-1">{errors.roadName}</p>}
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full h-9 px-3 bg-[#070D19] border border-slate-700 rounded-md text-slate-100 focus:outline-none focus:border-sky-500"
              />
              {errors.location && <p className="text-red-400 text-[11px] mt-1">{errors.location}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Latitude</label>
              <input
                type="text"
                value={form.lat}
                onChange={(e) => setForm({ ...form, lat: e.target.value })}
                className="w-full h-9 px-3 bg-[#070D19] border border-slate-700 rounded-md text-slate-100 font-mono focus:outline-none focus:border-sky-500"
              />
              {errors.lat && <p className="text-red-400 text-[11px] mt-1">{errors.lat}</p>}
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Longitude</label>
              <input
                type="text"
                value={form.lng}
                onChange={(e) => setForm({ ...form, lng: e.target.value })}
                className="w-full h-9 px-3 bg-[#070D19] border border-slate-700 rounded-md text-slate-100 font-mono focus:outline-none focus:border-sky-500"
              />
              {errors.lng && <p className="text-red-400 text-[11px] mt-1">{errors.lng}</p>}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-300 border border-slate-700 rounded-md hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-sky-500 text-slate-950 rounded-md hover:bg-sky-400 cursor-pointer"
            >
              {isEditing ? 'Save Changes' : 'Add Camera'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
