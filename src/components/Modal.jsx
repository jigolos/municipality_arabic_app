import { CloseIcon } from "./Icons";

export default function Modal({ open, title, description, onClose, children, wide = false }) {
  if (!open) return null;
  return (
    <div className="modal-shell" role="dialog" aria-modal="true">
      <button className="modal-backdrop" onClick={onClose} aria-label="إغلاق" />
      <div className={`modal-card ${wide ? "wide" : ""}`}>
        <div className="modal-header">
          <div>
            <h3>{title}</h3>
            {description ? <p>{description}</p> : null}
          </div>
          <button className="icon-button" onClick={onClose} aria-label="إغلاق">
            <CloseIcon />
          </button>
        </div>
        <div className="modal-content">{children}</div>
      </div>
    </div>
  );
}
