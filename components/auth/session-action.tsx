"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Menu } from "@base-ui/react/menu";
import { ArrowUpRight, ChevronDown, LayoutDashboard, LogOut, PlusCircle, ShoppingCart, Truck, Trash2, UserRound } from "lucide-react";
import { signOut, useSession, authClient } from "@/lib/auth/auth-client";

type SessionActionProps = {
  className?: string;
};

export function SessionAction({ className = "" }: SessionActionProps) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [pending, setPending] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deleteBusy, setDeleteBusy] = useState(false);

  if (isPending) {
    return <span className={className} aria-hidden="true" />;
  }

  if (!session) {
    return (
      <Link className={className} href="/login">
        Sign in <ArrowUpRight aria-hidden="true" size={16} />
      </Link>
    );
  }

  async function handleSignOut() {
    setPending(true);
    try {
      await signOut();
      router.replace("/");
    } finally {
      setPending(false);
    }
  }

  async function handleDeleteAccount() {
    setDeleteBusy(true);
    setDeleteError("");
    try {
      const result = await authClient.deleteUser({ password: deletePassword });
      if (result?.error) {
        setDeleteError(result.error.message || "Could not delete your account.");
        setDeleteBusy(false);
        return;
      }
      router.replace("/");
      router.refresh();
    } catch {
      setDeleteError("Could not delete your account.");
      setDeleteBusy(false);
    }
  }

  if (showDelete) {
    return (
      <div className="account-delete-panel" role="dialog" aria-label="Delete account">
        <p className="eyebrow">Permanently delete</p>
        <h3>Delete your account?</h3>
        <p>This removes your profile and your cart from our servers. It cannot be undone.</p>
        <label className="account-delete-password">
          Your password
          <input type="password" autoComplete="current-password" value={deletePassword} onChange={(event) => setDeletePassword(event.target.value)} placeholder="Enter your password" />
        </label>
        {deleteError && <p className="form-error" role="alert">{deleteError}</p>}
        <div className="account-delete-actions">
          <button type="button" className="button button--ghost" onClick={() => { setShowDelete(false); setDeletePassword(""); setDeleteError(""); }} disabled={deleteBusy}>Cancel</button>
          <button type="button" className="button button--danger" onClick={handleDeleteAccount} disabled={deleteBusy || !deletePassword}>
            {deleteBusy ? "Deleting…" : "Delete account"}
          </button>
        </div>
      </div>
    );
  }

  const displayName = session.user.name || session.user.email || "Account";
  const initials = displayName.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const isAdmin = (session.user as typeof session.user & { role?: string }).role === "admin";

  return (
    <Menu.Root>
      <Menu.Trigger className={`${className} account-menu-trigger`} aria-label={`Account menu for ${displayName}`}>
        <span className="account-avatar" aria-hidden="true">{initials || <UserRound size={16} />}</span>
        <span className="account-menu-trigger__name">{displayName}</span>
        <ChevronDown aria-hidden="true" size={15} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className="account-menu-positioner" side="bottom" align="end" sideOffset={8} collisionPadding={12}>
          <Menu.Popup className="account-menu-popup">
            <div className="account-menu-popup__identity"><span className="account-avatar account-avatar--large" aria-hidden="true">{initials || <UserRound size={18} />}</span><span><b>{displayName}</b><small>{session.user.email}</small></span></div>
            <Menu.Separator className="account-menu-separator" />
            <Menu.LinkItem className="account-menu-link" href="/seller/new"><PlusCircle size={15} />Sell your item here</Menu.LinkItem>
            <Menu.LinkItem className="account-menu-link" href="/cart"><ShoppingCart size={15} />My cart</Menu.LinkItem>
            <Menu.LinkItem className="account-menu-link" href="/order-history"><Truck size={15} />Order history</Menu.LinkItem>
            {isAdmin && <Menu.LinkItem className="account-menu-link" href="/admin"><LayoutDashboard size={15} />Admin dashboard</Menu.LinkItem>}
            <Menu.Separator className="account-menu-separator" />
            <Menu.Item className="account-menu-item account-menu-item--danger" onClick={() => setShowDelete(true)}><Trash2 size={16} />Delete account</Menu.Item>
            <Menu.Item className="account-menu-item" onClick={handleSignOut} disabled={pending}><LogOut size={16} />{pending ? "Signing out…" : "Log out"}</Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

export function GuestRegisterLink({ className = "", children = "Start selling" }: SessionActionProps & { children?: ReactNode }) {
  const { data: session, isPending } = useSession();

  if (isPending || session) return null;

  return (
    <Link className={className} href="/register">
      {children ?? "Start selling"} <ArrowUpRight aria-hidden="true" size={14} />
    </Link>
  );
}
