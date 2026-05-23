"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import useAssignmentStore from "@/store/useAssignmentStore";

const navItems = [
  {
    href: "/",
    label: "Home",
    key: "home",
    icon: (
      <svg
        width="21"
        height="21"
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
    ),
  },
  {
    href: "#groups",
    label: "My Groups",
    key: "groups",
    icon: (
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    href: "/",
    label: "Assignments",
    key: "assignments",
    icon: (
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
        <path d="M9 13h6" />
        <path d="M9 17h6" />
        <path d="M9 9h1" />
      </svg>
    ),
  },
  {
    href: "#toolkit",
    label: "AI Teacher’s Toolkit",
    key: "toolkit",
    icon: (
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M8 7h8" />
        <path d="M8 11h8" />
        <path d="M8 15h5" />
      </svg>
    ),
  },
  {
    href: "#library",
    label: "My Library",
    key: "library",
    icon: (
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 12a9 9 0 1 1-9-9" />
        <path d="M21 3v9h-9" />
      </svg>
    ),
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { assignments } = useAssignmentStore();

  return (
    <aside className="sidebar no-print">
      <div className="sidebar__logo">
        <span className="veda-logo">V</span>
        <span className="sidebar__brand">VedaAI</span>
      </div>

      <Link href="/create" className="sidebar__create">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="m12 2 1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2Z" />
          <path d="m19 15 .8 2.7 2.7.8-2.7.8L19 23l-.8-2.7-2.7-.8 2.7-.8L19 15Z" />
        </svg>
        <span>Create Assignment</span>
      </Link>

      <nav className="sidebar__nav">
        {navItems.map((item) => {
          const isActive = item.key === "assignments" && pathname === "/";
          return (
            <Link
              key={item.key}
              href={item.href}
              className={`sidebar__nav-item ${isActive ? "sidebar__nav-item--active" : ""}`}
            >
              {item.icon}
              <span className="flex-1">{item.label}</span>
              {item.key === "assignments" && assignments.length > 0 && (
                <span className="sidebar__nav-badge">{assignments.length}</span>
              )}
              {item.key === "library" && assignments.length === 0 && (
                <span className="sidebar__nav-badge">32</span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="sidebar__bottom">
        <button className="sidebar__settings">
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.31-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09A1.65 1.65 0 0 0 15 4.6a1.65 1.65 0 0 0 1.82-.31l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.22.52.74.9 1.31.9H21a2 2 0 1 1 0 4h-.09c-.57 0-1.09.38-1.51 1.1Z" />
          </svg>
          <span>Settings</span>
        </button>
        <div className="sidebar__profile">
          <div className="sidebar__avatar">👨‍🏫</div>
          <div className="flex-1 min-w-0">
            <div className="text-[15px] font-bold text-[#2f3135] truncate">
              Delhi Public School
            </div>
            <div className="text-[13px] text-[#70757d] truncate">
              Bokaro Steel City
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
