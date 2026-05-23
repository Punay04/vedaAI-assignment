"use client";
import React from "react";
import { usePathname, useRouter } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { MobileNav } from "./MobileNav";

function BellIcon() {
  return (
    <span className="app-topbar__bell" aria-hidden="true">
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 7h18s-3 0-3-7" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    </span>
  );
}

function UserChip() {
  return (
    <div className="app-topbar__user">
      <div className="app-avatar">👨‍🏫</div>
      <span>John Doe</span>
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </div>
  );
}

function MobileChrome() {
  return (
    <div className="mobile-chrome no-print">
      <div className="mobile-header">
        <div className="mobile-header__brand">
          <span className="veda-logo veda-logo--sm">V</span>
          <strong>VedaAI</strong>
        </div>
        <div className="mobile-header__actions">
          <BellIcon />
          <div className="app-avatar app-avatar--sm">👨‍🏫</div>
          <button aria-label="Menu" className="mobile-header__menu">
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </div>
  );
}

function TopBar() {
  const pathname = usePathname();
  const router = useRouter();
  const isCreate = pathname.startsWith("/create");
  const isAssignment = pathname.startsWith("/assignment/");
  const title = isCreate
    ? "Assignment"
    : isAssignment
      ? "Create New"
      : "Assignment";

  return (
    <header className="app-topbar no-print">
      <div className="app-topbar__left">
        <button
          className="app-topbar__back"
          aria-label="Go back"
          onClick={() => router.back()}
        >
          <svg
            width="25"
            height="25"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
          </svg>
        </button>
        <span className="app-topbar__crumb-icon">
          {isAssignment ? (
            "✦"
          ) : (
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
          )}
        </span>
        <span className="app-topbar__title">{title}</span>
      </div>
      <div className="app-topbar__right">
        <BellIcon />
        <UserChip />
      </div>
    </header>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <MobileChrome />
        <TopBar />
        <div className="page-stage">{children}</div>
      </main>
      <MobileNav />
    </div>
  );
}
