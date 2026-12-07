"use client";

import { useState, type FormEvent } from "react";
import { FaUserCircle } from "react-icons/fa";
import { emptyUser, useAccountContext, type User } from "../../../account/AccountContext";
import { createUser, getAccountError, updateUser } from "../../../account/client";
import { enrollIntoCourse, unenrollFromCourse } from "../../enrollmentsClient";
import PeopleDetails from "./Details";

export default function PeopleTable({ users, fetchUsers, courseId, creating, onCancel }: {
  users: User[];
  fetchUsers: () => void;
  courseId?: string;
  creating?: boolean;
  onCancel?: () => void;
}) {
  const { currentUser, setCurrentUser } = useAccountContext();
  const canManage = currentUser?.role === "FACULTY" || currentUser?.role === "ADMIN";
  const [person, setPerson] = useState<User>({ ...emptyUser });
  const [details, setDetails] = useState<string>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (person._id) {
        const changes = { ...person };
        if (currentUser?.role !== "ADMIN") delete (changes as Partial<User>).role;
        const saved = await updateUser(changes);
        if (saved._id === currentUser?._id) setCurrentUser(saved);
        if (courseId && !users.some((user) => user._id === saved._id)) await enrollIntoCourse(saved._id, courseId);
      } else {
        const user = await createUser({ ...person, password: person.password ?? "" });
        if (courseId) {
          // Keep the new ID so a retry can enroll the same account.
          try {
            await enrollIntoCourse(user._id, courseId);
          } catch (failure) {
            setPerson(user);
            throw failure;
          }
        }
      }
      setPerson({ ...emptyUser });
      onCancel?.();
      fetchUsers();
    } catch (failure) {
      setError(getAccountError(failure, "Could not save this person."));
    } finally {
      setBusy(false);
    }
  }

  async function removeEnrollment(id: string) {
    if (!courseId) return;
    setBusy(true);
    setError("");
    try {
      await unenrollFromCourse(id, courseId);
      fetchUsers();
    } catch (failure) {
      setError(getAccountError(failure, "Could not remove this enrollment."));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div id="wd-people-table" className="overflow-x-auto">
      {error && <p role="alert">{error}</p>}
      {details && <PeopleDetails key={details} uid={details} onClose={() => {
        setDetails(undefined);
        fetchUsers();
      }} />}
      {canManage && (courseId || creating) && <form onSubmit={save} id="wd-people-form" className="mb-4 flex flex-wrap items-end gap-2">
        {(["firstName", "lastName", "username", "password", "email", "loginId", "section", "lastActivity", "totalActivity"] as const).map((field) => (
          <label key={field} className="text-sm">
            {field}
            <input id={`wd-person-${field}`} type={field === "password" ? "password" : "text"} value={person[field] ?? ""} onChange={(event) => setPerson({ ...person, [field]: event.target.value })} required={field === "username" || (field === "password" && !person._id)} className="block rounded border border-neutral-300 px-3 py-1.5" />
          </label>
        ))}
        <label className="text-sm">Role
          <select id="wd-person-role" disabled={currentUser?.role !== "ADMIN"} value={person.role} onChange={(event) => setPerson({ ...person, role: event.target.value })} className="block rounded border border-neutral-300 px-3 py-1.5">
            {["USER", "ADMIN", "FACULTY", "STUDENT", "TA"].map((role) => <option key={role}>{role}</option>)}
          </select>
        </label>
        <button id="wd-save-person" type="submit" disabled={busy} className="rounded bg-blue-600 px-3 py-1.5 text-white">{person._id ? "Update" : "Add person"}</button>
        {(person._id || creating) && <button type="button" onClick={() => { setPerson({ ...emptyUser }); onCancel?.(); }} className="rounded border border-neutral-300 px-3 py-1.5">Cancel</button>}
      </form>}
      <table className="w-full border-collapse text-left text-sm">
        <thead><tr className="border-b border-neutral-300">
          {["Name", "Login ID", "Section", "Role", "Last Activity", "Total Activity"].map((label) => <th key={label} className="p-2">{label}</th>)}
          {canManage && courseId && <th className="p-2">Actions</th>}
        </tr></thead>
        <tbody>{users.map((user) => <tr key={user._id} className="odd:bg-neutral-50">
          <td className="wd-full-name p-2 text-nowrap"><button type="button" className="text-left underline" onClick={() => setDetails(user._id)}><FaUserCircle className="me-2 inline text-4xl text-neutral-500" /><span className="wd-first-name">{user.firstName || (!user.lastName && user.username)}</span>{" "}<span className="wd-last-name">{user.lastName}</span></button></td>
          <td className="wd-login-id p-2">{user.loginId}</td><td className="wd-section p-2">{user.section}</td><td className="wd-role p-2">{user.role}</td><td className="wd-last-activity p-2">{user.lastActivity}</td><td className="wd-total-activity p-2">{user.totalActivity}</td>
          {canManage && courseId && <td className="p-2">{(currentUser?.role === "ADMIN" || user.role === "STUDENT" || user._id === currentUser?._id) && <button type="button" onClick={() => setPerson({ ...emptyUser, ...user })} className="me-2 rounded bg-yellow-400 px-2 py-1">Edit</button>}<button type="button" disabled={busy} onClick={() => void removeEnrollment(user._id)} className="rounded bg-red-600 px-2 py-1 text-white">Remove</button></td>}
        </tr>)}</tbody>
      </table>
    </div>
  );
}
