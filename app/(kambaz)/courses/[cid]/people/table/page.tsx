"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getAccountError } from "../../../../account/client";
import type { User } from "../../../../account/AccountContext";
import { findUsersForCourse } from "../../../client";
import PeopleTable from "../Table";

export default function PeopleTablePage() {
  const { cid } = useParams<{ cid: string }>();
  const [result, setResult] = useState<{ cid: string; users: User[]; error?: string }>();
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void findUsersForCourse(cid, controller.signal).then((users) => setResult({ cid, users })).catch((failure) => {
      if (!controller.signal.aborted) setResult({ cid, users: [], error: getAccountError(failure, "Could not load the course roster.") });
    });
    return () => controller.abort();
  }, [cid, revision]);

  const current = result?.cid === cid ? result : undefined;
  return (
    <>
      {current?.error && <p role="alert">{current.error}</p>}
      <PeopleTable key={cid} users={current?.users ?? []} courseId={cid}
        fetchUsers={() => setRevision((value) => value + 1)} />
    </>
  );
}
