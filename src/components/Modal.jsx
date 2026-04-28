import { X } from 'lucide-react';

const Modal = ({ title, onClose, children }) => (
  <div className="modal-overlay" onClick={onClose}>
    <div className="modal-box" onClick={(e) => e.stopPropagation()}>
      <div className="modal-header">
        <h2 className="modal-title">{title}</h2>
        <button className="btn btn-icon" onClick={onClose}>
          <X size={16} />
        </button>
      </div>
      {children}
    </div>
  </div>
);

export default Modal;
