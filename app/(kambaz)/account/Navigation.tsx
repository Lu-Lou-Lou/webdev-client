"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useAccountContext } from "./AccountContext";

export default function AccountNavigation() {
  const { currentUser } = useAccountContext();
  const pathname = usePathname() ?? "";
  const signin = "/account/signin";
  const signup = "/account/signup";
  const profile = "/account/profile";

  return (
    <div id="wd-account-navigation" className="wd list-group rounded-none text-lg">
      {!currentUser && <>
      <Link
        href={signin}
        id="wd-account-signin-link"
        className={
          pathname === signin
            ? "list-group-item active border-0"
            : "list-group-item border-0 text-red-600"
        }
      >
        Signin
      </Link>
      <Link
        href={signup}
        id="wd-account-signup-link"
        className={
          pathname === signup
            ? "list-group-item active border-0"
            : "list-group-item border-0 text-red-600"
        }
      >
        Signup
      </Link>
      </>}
      {currentUser && <Link
        href={profile}
        id="wd-account-profile-link"
        className={
          pathname === profile
            ? "list-group-item active border-0"
            : "list-group-item border-0 text-red-600"
        }
      >
        Profile
      </Link>}
      {currentUser?.role === "ADMIN" && <Link
        href="/account/users"
        id="wd-account-users-link"
        className={pathname === "/account/users"
          ? "list-group-item active border-0"
          : "list-group-item border-0 text-red-600"}
      >
        Users
      </Link>}
    </div>
  );
}