"use client";

import { useEffect, useState } from "react";
import { useAccountContext, type User } from "../../../account/AccountContext";
import { deleteUser, findUserById, getAccountError, updateUser } from "../../../account/client";

export default function PeopleDetails({ uid, onClose }: { uid: string; onClose: () => void }) {
  const { currentUser, setCurrentUser } = useAccountContext();
  const [user, setUser] = useState<User>();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isSelf = currentUser?._id === uid;
  const canEdit = isSelf || currentUser?.role === "ADMIN" ||
    (currentUser?.role === "FACULTY" && user?.role === "STUDENT");

  useEffect(() => {
    const controller = new AbortController();
    void findUserById(uid, controller.signal).then(setUser).catch((failure) => {
      if (!controller.signal.aborted) setError(getAccountError(failure, "Could not load this user."));
    });
    return () => controller.abort();
  }, [uid]);

  async function saveUser() {
    const [firstName = "", ...last] = name.trim().split(/\s+/);
    setBusy(true);
    setError("");
    try {
      const saved = await updateUser({ _id: uid, firstName, lastName: last.join(" ") });
      setUser(saved);
      if (isSelf) setCurrentUser(saved);
      setEditing(false);
    } catch (failure) {
      setError(getAccountError(failure, "Could not save this user."));
    } finally {
      setBusy(false);
    }
  }

  async function removeUser() {
    if (!window.confirm("Delete this user?")) return;
    setBusy(true);
    setError("");
    try {
      await deleteUser(uid);
      if (isSelf) setCurrentUser(null);
      onClose();
    } catch (failure) {
      setError(getAccountError(failure, "Could not delete this user."));
      setBusy(false);
    }
  }

  return (
    <section className="mb-4 rounded border border-neutral-300 p-4" aria-label="User details">
      {error && <p role="alert">{error}</p>}
      {!user && !error && <p role="status">Loading user…</p>}
      {user && <>
        {editing ? <form onSubmit={(event) => { event.preventDefault(); void saveUser(); }}>
          <input aria-label="Full name" className="wd-edit-name rounded border px-2 py-1"
            value={name} onChange={(event) => setName(event.target.value)} required />
          <button className="wd-save ms-2 underline" disabled={busy}>Save</button>
        </form> : <div className="wd-name font-semibold">
          {`${user.firstName} ${user.lastName}`.trim() || user.username}
          {canEdit && <button type="button" className="wd-edit ms-2 underline" onClick={() => {
            setName(`${user.firstName} ${user.lastName}`.trim());
            setEditing(true);
          }}>Edit name</button>}
        </div>}
        <dl className="my-2 grid grid-cols-[max-content_1fr] gap-x-3 text-sm">
          <dt>Username</dt><dd>{user.username}</dd>
          <dt>Email</dt><dd>{user.email}</dd>
          <dt>Role</dt><dd className="wd-roles">{user.role}</dd>
          <dt>Login ID</dt><dd className="wd-login-id">{user.loginId}</dd>
          <dt>Section</dt><dd className="wd-section">{user.section}</dd>
          <dt>Total activity</dt><dd className="wd-total-activity">{user.totalActivity}</dd>
        </dl>
        {(isSelf || currentUser?.role === "ADMIN") && <button className="wd-delete me-3 text-red-700 underline"
          type="button" disabled={busy} onClick={() => void removeUser()}>Delete</button>}
      </>}
      <button type="button" className="wd-cancel underline" disabled={busy} onClick={onClose}>Close</button>
    </section>
  );
}
