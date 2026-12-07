"use client";

import Link from "next/link";
import { AccountProvider, useAccountContext } from "../../(kambaz)/account/AccountContext";
import Session from "../../(kambaz)/account/Session";
import UserDirectory from "../../(kambaz)/account/users/Users";

function LabUserDirectory() {
  const { currentUser } = useAccountContext();
  const canCreate = currentUser?.role === "ADMIN" || currentUser?.role === "FACULTY";
  return (
    <>
      {!canCreate && <p><Link className="text-blue-700 underline" href="/account/signin">Sign in</Link> with a faculty or administrator account to create users.</p>}
      <UserDirectory canCreate={canCreate} />
    </>
  );
}

export default function Users() {
  return (
    <section id="wd-lab6-users" aria-labelledby="wd-lab6-user-queries">
      <h3 id="wd-lab6-user-queries" className="text-xl font-semibold">User queries and editing</h3>
      <AccountProvider>
        <Session><LabUserDirectory /></Session>
      </AccountProvider>
    </section>
  );
}
