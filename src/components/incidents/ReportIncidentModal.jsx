import { useState } from 'react';
import { X } from 'lucide-react';

const CATEGORIES = [
  'Possible accident',
  'Stalled vehicle',
  'Road obstruction',
  'Construction',
  'Waterlogging',
];

const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];

export default function ReportIncidentModal({ open, cameras = [], onSubmit, onClose }) {
  const [form, setForm] = useState({
    category: 'Stalled vehicle',
    severity: 'Medium',
    roadName: 'Anna Salai – Gemini Circle',
    cameraId: cameras[0]?.id || '',
    description: '',
  });
  const [errors, setErrors] = useState({});

  if (!open) return null;

  const validate = () => {
    const next = {};
    if (!form.roadName.trim() || form.roadName.trim().length < 4) {
      next.roadName = 'Enter a valid road or junction name.';
    }
    if (!form.description.trim() || form.description.trim().length < 10) {
      next.description = 'Provide at least 10 characters describing the road event.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      category: form.category,
      severity: form.severity,
      roadName: form.roadName.trim(),
      cameraId: form.cameraId || null,
      description: form.description.trim(),
    });
    setForm({
      category: 'Stalled vehicle',
      severity: 'Medium',
      roadName: 'Anna Salai – Gemini Circle',
      cameraId: cameras[0]?.id || '',
      description: '',
    });
    setErrors({});
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg bg-[#0F172A] border border-slate-700 rounded-md shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <h3 className="text-sm font-semibold text-slate-100">Manual Incident Report</h3>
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
              <label className="block text-slate-300 font-medium mb-1">Incident Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full h-9 px-3 bg-[#070D19] border border-slate-700 rounded-md text-slate-100 focus:outline-none focus:border-sky-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Severity</label>
              <select
                value={form.severity}
                onChange={(e) => setForm({ ...form, severity: e.target.value })}
                className="w-full h-9 px-3 bg-[#070D19] border border-slate-700 rounded-md text-slate-100 focus:outline-none focus:border-sky-500"
              >
                {SEVERITIES.map((sev) => (
                  <option key={sev} value={sev}>
                    {sev}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Road / Junction Name</label>
              <input
                type="text"
                value={form.roadName}
                onChange={(e) => setForm({ ...form, roadName: e.target.value })}
                className="w-full h-9 px-3 bg-[#070D19] border border-slate-700 rounded-md text-slate-100 focus:outline-none focus:border-sky-500"
              />
              {errors.roadName && <p className="text-red-400 text-[11px] mt-1">{errors.roadName}</p>}
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Nearest Camera (Optional)</label>
              <select
                value={form.cameraId}
                onChange={(e) => setForm({ ...form, cameraId: e.target.value })}
                className="w-full h-9 px-3 bg-[#070D19] border border-slate-700 rounded-md text-slate-100 focus:outline-none focus:border-sky-500"
              >
                <option value="">None / Field Report</option>
                {cameras.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.id} — {c.location}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1">Field Observation Notes</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe lane blockage, traffic police dispatch, or waterlogging depth..."
              className="w-full p-3 bg-[#070D19] border border-slate-700 rounded-md text-slate-100 focus:outline-none focus:border-sky-500"
            />
            {errors.description && (
              <p className="text-red-400 text-[11px] mt-1">{errors.description}</p>
            )}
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
              Submit Manual Report
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
