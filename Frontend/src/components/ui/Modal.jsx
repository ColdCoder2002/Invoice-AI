import { X } from "lucide-react";
import { useEffect, useId, useRef } from "react";

// Native <dialog>: focus trap, Escape aur backdrop browser khud sambhalta hai
const Modal = ({ title, onClose, children }) => {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[90vh] w-[min(34rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-line bg-surface p-6 text-ink shadow-2xl backdrop:bg-black/50"
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2 id={titleId} className="text-xl font-bold">
          {title}
        </h2>
        <button type="button" onClick={onClose} aria-label="Close" className="-m-2 p-2 text-muted hover:text-ink">
          <X className="size-5" />
        </button>
      </div>
      {children}
    </dialog>
  );
};

export default Modal;
