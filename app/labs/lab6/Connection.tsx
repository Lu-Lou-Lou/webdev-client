"use client";

import { useState } from "react";
import { readConnection, STATUS_API } from "./client";

export default function Connection() {
  const [message, setMessage] = useState("Click to read the connection status.");
  const [pending, setPending] = useState(false);

  async function check() {
    setPending(true);
    try {
      const { mongo, note } = await readConnection();
      setMessage(`MongoDB ${mongo ? "connected" : "disconnected"}. Connection string ${note}.`);
    } catch {
      setMessage("Could not reach the Express server.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section id="wd-lab6-connection" className="space-y-2">
      <h3 className="text-xl font-semibold">MongoDB connection</h3>
      <button type="button" className="rounded bg-blue-600 px-3 py-1 text-white" disabled={pending}
        onClick={() => void check()}>Read connection status</button>
      <a className="ms-3 text-blue-700 underline" href={STATUS_API}>Status API</a>
      <p role="status">{pending ? "Checking connection…" : message}</p>
    </section>
  );
}
