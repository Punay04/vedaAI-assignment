import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export function EmptyState() {
  return (
    <section className="dashboard-page dashboard-empty">
      <div className="empty-state__illustration" aria-hidden="true">
        <div className="empty-state__orb" />
        <svg className="empty-state__squiggle" viewBox="0 0 126 78" fill="none">
          <path
            d="M5 65C36 55 41 19 61 22C78 25 65 50 48 38C33 27 58 13 78 3"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
        <div className="empty-state__doc">
          <div className="empty-state__doc-line empty-state__doc-line--ink" />
          <div className="empty-state__doc-line" />
          <div className="empty-state__doc-line" />
          <div className="empty-state__doc-line" />
          <div className="empty-state__doc-line empty-state__doc-line--short" />
        </div>
        <div className="empty-state__badge">
          <span />
          <strong />
        </div>
        <div className="empty-state__magnifier">
          <span>×</span>
        </div>
        <span className="empty-state__sparkle empty-state__sparkle--one">
          ✧
        </span>
        <span className="empty-state__sparkle empty-state__sparkle--two">
          •
        </span>
      </div>

      <h2>No assignments yet</h2>
      <p>
        Create your first assignment to start collecting and grading student
        submissions. You can set up rubrics, define marking criteria, and let AI
        assist with grading.
      </p>
      <Link href="/create">
        <Button
          size="lg"
          icon={
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          }
        >
          Create Your First Assignment
        </Button>
      </Link>
      <Link href="/create" className="md:hidden">
        <button className="fab" aria-label="Create Assignment">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
      </Link>
    </section>
  );
}
