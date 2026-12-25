import { useState } from "react";
import { getErrorMessage } from "../../utils/errors.js";
import Button from "./Button.jsx";
import FormError from "./FormError.jsx";
import Modal from "./Modal.jsx";

const ConfirmDialog = ({ title, message, confirmLabel, onConfirm, onClose }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose}>
      <FormError message={error} />
      <p className="mt-2 text-sm text-muted">{message}</p>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Go back
        </Button>
        <Button variant="danger" loading={busy} onClick={confirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
