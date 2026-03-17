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
  updateDoc,
} from "firebase/firestore";
import AdminViewModal, { formatTs } from "@/components/AdminViewModal";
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

  // Sync URL
  useEffect(() => {
    const qs = new URLSearchParams();
    if (eventId) qs.set("eventId", eventId);
    if (sectionId) qs.set("sectionId", sectionId);
    router.replace(qs.toString() ? `/admin?${qs}` : "/admin");
  }, [eventId, sectionId, router]);

  // Live subscription
  useEffect(() => {
    setLoading(true);
    let unsub = () => {};

    try {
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

        unsub = onSnapshot(qy, (snap) => {
          setFeedbacks(
            snap.docs.map((d) => ({
              id: d.id,
              ...d.data(),
              _ref: d.ref,
              _path: d.ref.path,
            }))
          );
          setLoading(false);
        });
      } else if (eventId) {
        const qy = query(
          collectionGroup(db, "feedbacks"),
          where("eventId", "==", eventId),
          orderBy("createdAt", "desc")
        );

        unsub = onSnapshot(qy, (snap) => {
          setFeedbacks(
            snap.docs.map((d) => ({
              id: d.id,
              ...d.data(),
              _ref: d.ref,
              _path: d.ref.path,
            }))
          );
          setLoading(false);
        });
      } else {
        const ref = collection(db, "feedbacks");
        const qy = query(ref, orderBy("createdAt", "desc"), limit(100));

        unsub = onSnapshot(qy, (snap) => {
          setFeedbacks(
            snap.docs.map((d) => ({
              id: d.id,
              ...d.data(),
              _ref: d.ref,
              _path: d.ref.path,
            }))
          );
          setLoading(false);
        });
      }
    } catch (e) {
      console.error("Subscription error", e);
      setLoading(false);
    }

    return () => unsub();
  }, [eventId, sectionId]);

  // Delete
  const handleDelete = async (row) => {
    if (!row?._ref) return;

    const ok = window.confirm("Delete this feedback?");
    if (!ok) return;

    try {
      setBusyId(row.id);
      await deleteDoc(row._ref);
    } catch (err) {
      console.error("Delete error:", err);
    } finally {
      setBusyId(null);
    }
  };

  // Approve
  const handleApprove = async (row) => {
    if (!row?._ref) return;

    try {
      setBusyId(row.id);

      await updateDoc(row._ref, {
        approved: true,
      });
    } catch (err) {
      console.error("Approve error:", err);
    } finally {
      setBusyId(null);
    }
  };

  const total = useMemo(() => feedbacks.length, [feedbacks]);

  return (
    <main className="admin-background">
      <div className="admin-dashboard">
        <div className="flex justify-between mb-4">
          <h1 className="admin-header">Admin — Feedback Manager</h1>
          <div>{loading ? "Loading…" : `${total} feedbacks`}</div>
        </div>

        {/* Filters */}
        <div className="admin-filters">
          <input
            className="admin-input"
            placeholder="Event ID"
            value={eventId}
            onChange={(e) => setEventId(e.target.value.trim())}
          />
          <input
            className="admin-input"
            placeholder="Section ID"
            value={sectionId}
            onChange={(e) => setSectionId(e.target.value.trim())}
          />
        </div>

        {/* Table */}
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Content</th>
                <th>Name</th>
                <th>Event / Section</th>
                <th>Created</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading && (
                <tr>
                  <td colSpan={7} className="text-center py-6">
                    Loading…
                  </td>
                </tr>
              )}

              {!loading && feedbacks.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-6">
                    No feedback found
                  </td>
                </tr>
              )}

              {feedbacks.map((f) => (
                <tr key={f._path}>
                  <td>{f.title || "Untitled"}</td>
                  <td>{f.content}</td>
                  <td>{f.name || "Anonymous"}</td>

                  <td>
                    {f.eventId} / {f.sectionId}
                  </td>

                  <td>{formatTs(f.createdAt)}</td>

                  {/* ✅ STATUS */}
                  <td>
                    {f.approved ? (
                      <span className="text-green-600">Approved</span>
                    ) : (
                      <span className="text-yellow-600">Pending</span>
                    )}
                  </td>

                  {/* ✅ ACTIONS */}
                  <td>
                    <button onClick={() => setSelected(f)}>View</button>

                    <button
                      disabled={busyId === f.id}
                      onClick={() => handleDelete(f)}
                    >
                      Delete
                    </button>

                    <button
                      disabled={busyId === f.id || f.approved}
                      onClick={() => handleApprove(f)}
                    >
                      {f.approved ? "Approved" : "Approve"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <AdminViewModal
          open={!!selected}
          onClose={() => setSelected(null)}
          feedback={selected}
        />
      </div>
    </main>
  );
}