"use client";
import Modal from "./Modal";
import "./AdminViewModal.css";

export function formatTs(ts) {
  try {
    if (!ts) return "";
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleString();
  } catch {
    return "";
  }
}

export default function AdminViewModal({ open, onClose, feedback }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={feedback?.title || "Untitled"}
      cardClassName="a-modal-card"
      headerClassName="a-modal-header"
      closeClassName="w-[100%] flex justify-end"
      closeButtonClassName="a-modal-close-button"
      titleClassName="a-modal-title"
      bodyClassName="a-modal-body"
    >
      <div className="a-modal-content">{feedback?.content || ""}</div>

      <div className="a-modal-info-grid">
        <div>
          <span className="font-medium text-gray-700">Name:</span>{" "}
          {feedback?.name || "Anonymous"}
        </div>
        <div>
          <span className="font-medium text-gray-700">Created:</span>{" "}
          {formatTs(feedback?.createdAt) || "-"}
        </div>
        <div className="sm:col-span-2 break-all text-xs">
          <span className="font-medium text-gray-700">Path:</span>{" "}
          <code>{feedback?._path}</code>
        </div>
      </div>

      <div className="pt-2 text-xs text-gray-500">
        Event: <code>{feedback?.eventId || "-"}</code> • Section:{" "}
        <code>{feedback?.sectionId || "-"}</code>
      </div>
    </Modal>
  );
}
