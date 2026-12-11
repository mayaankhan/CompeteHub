import { useEffect, useRef } from "react";
import { FaTimes } from "react-icons/fa";

export default function Modal({ title, onClose, children }) {
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") closeRef.current();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <div className="ch-modal-backdrop" onClick={onClose}>
      <div
        className="ch-modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ch-modal-header">
          <h2 className="h5 mb-0">{title}</h2>
          <button
            type="button"
            className="ch-icon-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <FaTimes />
          </button>
        </div>
        <div className="ch-modal-body">{children}</div>
      </div>
    </div>
  );
}
