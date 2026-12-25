import { MoreHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { buttonClass } from "./Button.jsx";

const Menu = ({ label, items }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const closeOutside = (event) => {
      if (!ref.current.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  if (items.length === 0) return null;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={buttonClass("secondary", "px-3")}
      >
        <MoreHorizontal aria-hidden="true" className="size-4" />
      </button>
      {open && (
        <ul className="absolute left-0 z-20 mt-2 w-52 rounded-xl border border-line bg-surface p-1.5 shadow-lg sm:right-0 sm:left-auto">
          {items.map(({ name, icon: Icon, onSelect, danger }) => (
            <li key={name}>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onSelect();
                }}
                className={`flex min-h-10 w-full items-center gap-2.5 rounded-lg px-3 text-left text-sm font-medium hover:bg-ink/6 ${danger ? "text-danger" : ""}`}
              >
                <Icon aria-hidden="true" className="size-4" />
                {name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Menu;
