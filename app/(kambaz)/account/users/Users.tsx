"use client";

import { useEffect, useState } from "react";
import type { User } from "../AccountContext";
import { findAllUsers, getAccountError } from "../client";
import PeopleTable from "../../courses/[cid]/people/Table";

export default function Users({ canCreate = false }: { canCreate?: boolean }) {
  const [users, setUsers] = useState<User[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void findAllUsers({ role, name }, controller.signal).then((results) => {
      setUsers(results);
      setError("");
    }).catch((failure) => {
      if (!controller.signal.aborted) setError(getAccountError(failure, "Could not load users."));
    });
    return () => controller.abort();
  }, [role, name, revision]);

  return (
    <section id="wd-users" className="space-y-2">
      <h3 className="text-xl font-semibold">Users</h3>
      {canCreate && <button type="button" className="wd-add-user me-2 rounded bg-blue-600 px-3 py-1 text-white"
        onClick={() => setCreating((value) => !value)}>+ Users</button>}
      <input className="wd-filter-by-name me-2 rounded border px-2 py-1" aria-label="Search people"
        placeholder="Search people" value={name} maxLength={100} onChange={(event) => setName(event.target.value)} />
      <select className="wd-select-role rounded border px-2 py-1" aria-label="Filter by role"
        value={role} onChange={(event) => setRole(event.target.value)}>
        <option value="">All Roles</option>
        <option value="STUDENT">Students</option>
        <option value="TA">Assistants</option>
        <option value="FACULTY">Faculty</option>
        <option value="ADMIN">Administrators</option>
        <option value="USER">Users</option>
      </select>
      {error && <p role="alert">{error}</p>}
      <PeopleTable users={users} fetchUsers={() => setRevision((value) => value + 1)}
        creating={canCreate && creating} onCancel={() => setCreating(false)} />
    </section>
  );
}
