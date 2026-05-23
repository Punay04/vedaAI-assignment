"use client";
import React from "react";
import Link from "next/link";
import { useAssignments } from "@/hooks/useAssignments";
import { deleteAssignment } from "@/lib/api";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { AssignmentGrid } from "@/components/dashboard/AssignmentGrid";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";

function DashboardFilters() {
  return (
    <div className="dashboard-filters">
      <button className="dashboard-filter-btn" type="button">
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
          <path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" />
        </svg>
        <span>Filter By</span>
      </button>
      <label className="dashboard-search">
        <svg
          width="23"
          height="23"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <input placeholder="Search Assignment" />
      </label>
    </div>
  );
}

export default function DashboardPage() {
  const { assignments, loading, refetch } = useAssignments();
  const { addToast } = useToast();

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this assignment?")) return;
    try {
      await deleteAssignment(id);
      addToast("success", "Deleted", "Assignment has been deleted.");
      refetch();
    } catch {
      addToast("error", "Error", "Failed to delete assignment.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!assignments || assignments.length === 0) {
    return <EmptyState />;
  }

  return (
    <section className="dashboard-page dashboard-page--filled">
      <div className="dashboard-heading">
        <span className="dashboard-heading__dot" />
        <div>
          <h1>Assignments</h1>
          <p>Manage and create assignments for your classes.</p>
        </div>
      </div>

      <DashboardFilters />
      <AssignmentGrid assignments={assignments} onDelete={handleDelete} />

      <div className="dashboard-bottom-cta no-print">
        <Link href="/create">
          <Button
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
            Create Assignment
          </Button>
        </Link>
      </div>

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
