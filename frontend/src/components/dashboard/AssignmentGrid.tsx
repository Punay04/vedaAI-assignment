import React from "react";
import { Assignment } from "@/types";
import { AssignmentCard } from "./AssignmentCard";

interface AssignmentGridProps {
  assignments: Assignment[];
  onDelete?: (id: string) => void;
}

export function AssignmentGrid({ assignments, onDelete }: AssignmentGridProps) {
  return (
    <div className="assignment-grid">
      {assignments.map((a) => (
        <AssignmentCard key={a._id} assignment={a} onDelete={onDelete} />
      ))}
    </div>
  );
}
