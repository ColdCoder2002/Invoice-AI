import { useId } from "react";

const controlClass =
  "min-h-10 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm placeholder:text-muted/70 disabled:bg-canvas";

const Field = ({ as: Control = "input", label, hint, hideLabel = false, className = "", ...props }) => {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className={hideLabel ? "sr-only" : "mb-1 block text-sm font-semibold"}>
        {label}
      </label>
      <Control id={id} aria-describedby={hint ? `${id}-hint` : undefined} className={controlClass} {...props} />
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      )}
    </div>
  );
};

export default Field;
