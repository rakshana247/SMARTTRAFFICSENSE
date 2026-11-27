import ConfirmModal from '../common/ConfirmModal.jsx';

export default function DeleteCameraModal({ camera, onConfirm, onCancel }) {
  return (
    <ConfirmModal
      open={Boolean(camera)}
      title="Delete Camera Node"
      message={
        camera
          ? `Remove ${camera.id} (${camera.name}) from the active corridor registry? Historical analytics in SQLite will remain intact.`
          : ''
      }
      confirmLabel="Delete Camera"
      danger
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
