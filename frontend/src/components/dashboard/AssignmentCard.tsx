"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Assignment } from "@/types";

interface AssignmentCardProps {
  assignment: Assignment;
  onDelete?: (id: string) => void;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getDate().toString().padStart(2, "0")}-${(d.getMonth() + 1).toString().padStart(2, "0")}-${d.getFullYear()}`;
}

export function AssignmentCard({ assignment, onDelete }: AssignmentCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

  const handleClick = () => {
    if (!menuOpen) router.push(`/assignment/${assignment._id}`);
  };

  return (
    <article className="assignment-card" onClick={handleClick}>
      <div className="assignment-card__top">
        <h3>{assignment.title}</h3>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setMenuOpen(!menuOpen);
          }}
          aria-label="Assignment actions"
          className="assignment-card__menu"
        >
          <svg width="18" height="26" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="5" r="2" />
            <circle cx="12" cy="12" r="2" />
            <circle cx="12" cy="19" r="2" />
          </svg>
        </button>
      </div>

      <div className="assignment-card__meta">
        <span>
          <strong>Assigned on :</strong> {formatDate(assignment.assignedDate)}
        </span>
        <span>
          <strong>Due :</strong> {formatDate(assignment.dueDate)}
        </span>
      </div>

      {menuOpen && (
        <>
          <div
            className="fixed inset-0 z-[9]"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen(false);
            }}
          />
          <div className="assignment-card__dropdown">
            <button
              className="assignment-card__dropdown-item"
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen(false);
                router.push(`/assignment/${assignment._id}`);
              }}
            >
              View Assignment
            </button>
            <button
              className="assignment-card__dropdown-item assignment-card__dropdown-item--danger"
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen(false);
                onDelete?.(assignment._id);
              }}
            >
              Delete
            </button>
          </div>
        </>
      )}
    </article>
  );
}
