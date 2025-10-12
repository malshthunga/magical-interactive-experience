"use client";
import Modal from "./Modal";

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
      backdropClassName="fixed inset-0 bg-black/55"
      containerClassName="fixed inset-0 flex items-center justify-center p-4"
      cardClassName="w-full max-w-2xl bg-white rounded-2xl shadow-2xl"
      headerClassName="px-5 py-3 bg-purple-600 text-white flex-col rounded-t-2xl"
      closeClassName="w-[100%] flex justify-end"
      closeButtonClassName="rounded-md px-2 py-1 hover:bg-white/15"
      titleClassName="font-semibold text-lg leading-tight break-words"
      bodyClassName="p-5 space-y-3 overflow-auto max-h-[70vh]"
    >
      <div
        className="text-[15px] leading-6 text-gray-900 whitespace-pre-wrap break-words"
        style={{ overflowWrap: "anywhere", wordBreak: "break-word" }}
      >
        {feedback?.content || ""}
      </div>

      <div className="pt-2 text-sm text-gray-600 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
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
