"use client";

import { useAccountContext } from "../AccountContext";
import Users from "./Users";

export default function UsersPage() {
  const { currentUser } = useAccountContext();
  return currentUser?.role === "ADMIN" ? <Users canCreate /> : <p>Sign in as an administrator to manage users.</p>;
}
