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
      className="m-auto max-h-[90vh] w-[min(34rem,calc(100vw-2rem))] overflow-y-auto rounded-lg bg-white p-5 text-ink shadow-xl backdrop:bg-ink/40"
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2 id={titleId} className="text-lg font-semibold">
          {title}
        </h2>
        <button type="button" onClick={onClose} aria-label="Close" className="-m-2 p-2 text-muted hover:text-ink">
          ✕
        </button>
      </div>
      {children}
    </dialog>
  );
};

export default Modal;
