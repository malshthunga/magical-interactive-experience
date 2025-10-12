"use client";
import Modal from "./Modal";
import "./UserViewModal.css";

export default function UserViewModal({ open, onClose, feedback }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={feedback?.title || "Untitled"}
      containerClassName="fixed inset-0 flex items-center justify-center p-4"
      cardClassName="u-modal-card"
      headerClassName="u-modal-header"
      closeClassName="w-[95%] flex justify-end"
      closeButtonClassName="u-modal-close-button"
      titleClassName="u-modal-title"
      bodyClassName="u-modal-body"
    >
      <div className="u-modal-content">{feedback?.content}</div>
      {feedback?.name && (
        <div className="u-modal-name">
          <span>-- </span>
          {feedback?.name}
        </div>
      )}
    </Modal>
  );
}
