"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { db } from "@/lib/firebaseClient";
import {
  collection,
  collectionGroup,
  deleteDoc,
  onSnapshot,
  orderBy,
  query,
  where,
  limit,
} from "firebase/firestore";
import AdminViewModal from "@/components/AdminViewModal";
import { formatTs } from "@/components/AdminViewModal";
import "./admin.css";

export default function AdminPage() {
  const params = useSearchParams();
  const router = useRouter();
  const [eventId, setEventId] = useState(params.get("eventId") || "");
  const [sectionId, setSectionId] = useState(params.get("sectionId") || "");
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [selected, setSelected] = useState(null);

  // Sync URL with inputs
  useEffect(() => {
    const qs = new URLSearchParams();
    if (eventId) qs.set("eventId", eventId);
    if (sectionId) qs.set("sectionId", sectionId);
    router.replace(qs.toString() ? `/admin?${qs}` : "/admin");
  }, [eventId, sectionId, router]);

  // Live subscription based on filters
  useEffect(() => {
    setLoading(true);
    let unsub = () => {};
    try {
      // 1) Specific section
      if (eventId && sectionId) {
        const ref = collection(
          db,
          "events",
          eventId,
          "sections",
          sectionId,
          "feedbacks"
        );
        const qy = query(ref, orderBy("createdAt", "desc"));
        unsub = onSnapshot(
          qy,
          (snap) => {
            setFeedbacks(
              snap.docs.map((d) => ({
                id: d.id,
                ...d.data(),
                _ref: d.ref,
                _path: d.ref.path,
              }))
            );
            setLoading(false);
          },
          (err) => {
            console.error("Section subscription error", err);
            setLoading(false);
          }
        );
      }
      // 2) Entire event (all sections) via collectionGroup
      else if (eventId) {
        const qy = query(
          collectionGroup(db, "feedbacks"),
          where("eventId", "==", eventId),
          orderBy("createdAt", "desc")
        );
        unsub = onSnapshot(
          qy,
          (snap) => {
            setFeedbacks(
              snap.docs.map((d) => ({
                id: d.id,
                ...d.data(),
                _ref: d.ref,
                _path: d.ref.path,
              }))
            );
            setLoading(false);
          },
          (err) => {
            console.error("Event subscription error", err);
            setLoading(false);
          }
        );
      }
      // 3) Fallback: top-level `/feedbacks` (only if you use it)
      else {
        const ref = collection(db, "feedbacks");
        const qy = query(ref, orderBy("createdAt", "desc"), limit(100));
        unsub = onSnapshot(
          qy,
          (snap) => {
            setFeedbacks(
              snap.docs.map((d) => ({
                id: d.id,
                ...d.data(),
                _ref: d.ref,
                _path: d.ref.path,
              }))
            );
            setLoading(false);
          },
          (err) => {
            console.error("Top-level subscription error", err);
            setLoading(false);
          }
        );
      }
    } catch (e) {
      console.error("Subscription setup error", e);
      setLoading(false);
    }
    return () => unsub();
  }, [eventId, sectionId]);

  // Delete
  const handleDelete = async (row) => {
    if (!row?._ref) return;
    const ok = window.confirm(
      `Delete this feedback?\n\nTitle: ${row.title || "Untitled"}\n\nPath: ${
        row._path
      }`
    );
    if (!ok) return;
    try {
      setBusyId(row.id);
      await deleteDoc(row._ref);
    } catch (err) {
      console.error("Delete error:", err);
      alert("Delete failed. See console for details.");
    } finally {
      setBusyId(null);
    }
  };

  // Derived info
  const total = useMemo(() => feedbacks.length, [feedbacks]);

  return (
    <main className="admin-background">
      <div className="admin-dashboard">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h1 className="admin-header">Admin — Feedback Manager</h1>
          <div className="text-sm text-gray-600">
            {loading
              ? "Loading…"
              : `${total} feedback${total === 1 ? "" : "s"}`}
          </div>
        </div>

        {/* Filters */}
        <div className="admin-filters">
          <input
            className="admin-input"
            placeholder="Event ID (e.g. sxsw-sydney-2025)"
            value={eventId}
            onChange={(e) => setEventId(e.target.value.trim())}
          />
          <input
            className="admin-input"
            placeholder="Section ID (e.g. day-1-ai)"
            value={sectionId}
            onChange={(e) => setSectionId(e.target.value.trim())}
          />
          <button
            className="admin-button bg-purple-600 text-white hover:bg-purple-700"
            onClick={() => {
              /* URL is already synced */
            }}
          >
            Apply
          </button>
          {(eventId || sectionId) && (
            <button
              className="admin-button border hover:bg-gray-50"
              onClick={() => {
                setEventId("");
                setSectionId("");
              }}
            >
              Clear
            </button>
          )}
        </div>

        {/* Table */}
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th className="admin-table-header">Title</th>
                <th className="admin-table-header">Content</th>
                <th className="admin-table-header">Name</th>
                <th className="admin-table-header w-[10rem]">
                  Event / Section
                </th>
                <th className="admin-table-header w-[10rem]">Created</th>
                <th className="admin-table-header w-[10rem]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-3 py-6 text-center text-gray-500"
                  >
                    Loading…
                  </td>
                </tr>
              )}

              {!loading && feedbacks.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-3 py-6 text-center text-gray-500"
                  >
                    No feedback found for the current filter.
                  </td>
                </tr>
              )}

              {feedbacks.map((f) => (
                <tr key={f._path} className="border-t hover:bg-purple-50/40">
                  {/* Title */}
                  <td className="admin-table-title">
                    <div className="overflow-hidden text-ellipsis whitespace-nowrap">
                      {f.title || "Untitled"}
                    </div>
                  </td>

                  {/* Content */}
                  <td className="admin-table-cell">
                    <div className="overflow-hidden break-words line-clamp-2">
                      {f.content || ""}
                    </div>
                  </td>

                  {/* Name */}
                  <td className="admin-table-cell">
                    <div className="overflow-hidden text-ellipsis whitespace-nowrap">
                      {f.name || "Anonymous"}
                    </div>
                  </td>

                  <td className="px-3 py-2 text-gray-700">
                    <div className="text-[11px] leading-5">
                      <div>
                        <span className="font-medium">event:</span>{" "}
                        {f.eventId || "-"}
                      </div>
                      <div>
                        <span className="font-medium">section:</span>{" "}
                        {f.sectionId || "-"}
                      </div>
                    </div>
                  </td>

                  <td className="px-3 py-2 text-gray-600">
                    {formatTs(f.createdAt)}
                  </td>

                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      <button
                        className="admin-button border text-purple-700 border-purple-600 hover:bg-purple-50"
                        onClick={() => setSelected(f)}
                        title="View full feedback"
                      >
                        View
                      </button>
                      <button
                        className="admin-button border border-red-600 text-red-700 hover:bg-red-50 disabled:opacity-50"
                        disabled={busyId === f.id}
                        onClick={() => handleDelete(f)}
                        title={f._path}
                      >
                        {busyId === f.id ? "Deleting…" : "Delete"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-gray-500 mt-3">
          Tip: filter by <code>eventId</code> only to see all sections; add{" "}
          <code>sectionId</code> for one section.
        </p>
      </div>

      {/* View Modal */}
      <AdminViewModal
        open={!!selected}
        onClose={() => setSelected(null)}
        feedback={selected}
      />
    </main>
  );
}
