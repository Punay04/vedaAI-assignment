"use client";
import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { fetchAssignment, downloadPdf, regenerateAssignment } from "@/lib/api";
import { useWebSocket } from "@/hooks/useWebSocket";
import useAssignmentStore from "@/store/useAssignmentStore";
import { QuestionPaper } from "@/components/output/QuestionPaper";
import { ActionBar } from "@/components/output/ActionBar";
import { Spinner } from "@/components/ui/Spinner";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { Assignment } from "@/types";

export default function AssignmentPage() {
  const params = useParams();
  const id = params.id as string;
  const { addToast } = useToast();
  const {
    generationStatus,
    generationProgress,
    generationMessage,
    setCurrentAssignment,
    setGenerationStatus,
  } = useAssignmentStore();

  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);

  useWebSocket(id);

  const loadAssignment = useCallback(async () => {
    try {
      const data = await fetchAssignment(id);
      setAssignment(data);
      setCurrentAssignment(data);
      if (data.status === "generating") {
        setGenerationStatus("processing");
      } else if (data.status === "completed") {
        setGenerationStatus("completed");
      } else if (data.status === "failed") {
        setGenerationStatus("failed");
      }
    } catch {
      addToast("error", "Error", "Failed to load assignment");
    } finally {
      setLoading(false);
    }
  }, [id, setCurrentAssignment, setGenerationStatus, addToast]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadAssignment();
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [loadAssignment]);

  // Re-fetch when generation completes
  useEffect(() => {
    if (
      generationStatus === "completed" &&
      assignment?.status !== "completed"
    ) {
      const timeout = window.setTimeout(() => {
        void loadAssignment();
      }, 0);
      return () => window.clearTimeout(timeout);
    }
  }, [generationStatus, assignment?.status, loadAssignment]);

  const handleDownload = async () => {
    try {
      await downloadPdf(id);
      addToast("success", "Downloaded", "PDF has been downloaded");
    } catch {
      addToast("error", "Error", "Failed to download PDF");
    }
  };

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      await regenerateAssignment(id);
      setGenerationStatus("processing");
      addToast("info", "Regenerating", "AI is regenerating your assessment...");
      setAssignment((prev) =>
        prev ? { ...prev, status: "generating" } : prev,
      );
    } catch {
      addToast("error", "Error", "Failed to regenerate");
    } finally {
      setRegenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <p className="text-lg font-semibold text-[#101828] mb-2">
          Assignment not found
        </p>
        <p className="text-sm text-[#475467]">
          The assignment you&apos;re looking for doesn&apos;t exist.
        </p>
      </div>
    );
  }

  // Generating state
  if (assignment.status === "generating" || generationStatus === "processing") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center max-w-md mx-auto">
        <div className="bg-white rounded-xl shadow-[0_1px_3px_rgba(16,24,40,0.1)] p-8 w-full">
          <Spinner size="lg" className="text-[#F97316] mx-auto mb-6" />
          <h2 className="text-xl font-semibold text-[#101828] mb-2">
            Generating your assessment...
          </h2>
          <p className="text-sm text-[#475467] mb-6">
            {generationMessage ||
              "AI is crafting your question paper. This may take a moment."}
          </p>
          <div className="progress-bar mb-2">
            <div
              className="progress-bar__fill"
              style={{ width: `${generationProgress}%` }}
            />
          </div>
          <span className="text-xs text-[#98A2B3]">
            {generationProgress}% complete
          </span>
        </div>
      </div>
    );
  }

  // Failed state
  if (assignment.status === "failed" || generationStatus === "failed") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center max-w-md mx-auto">
        <div className="bg-white rounded-xl shadow-[0_1px_3px_rgba(16,24,40,0.1)] p-8 w-full">
          <div className="w-16 h-16 rounded-full bg-[#FEF3F2] flex items-center justify-center mx-auto mb-6">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#D92D20"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-[#101828] mb-2">
            Generation Failed
          </h2>
          <p className="text-sm text-[#475467] mb-6">
            {generationMessage ||
              "Something went wrong while generating the assessment. Please try again."}
          </p>
          <Button
            onClick={handleRegenerate}
            loading={regenerating}
            icon={
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="23 4 23 10 17 10" />
                <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" />
              </svg>
            }
          >
            Retry Generation
          </Button>
        </div>
      </div>
    );
  }

  // Completed state
  if (assignment.status === "completed" && assignment.generatedPaper) {
    return (
      <section className="output-page">
        <ActionBar
          status={assignment.status}
          onDownload={handleDownload}
          onRegenerate={handleRegenerate}
          loading={regenerating}
        />
        <QuestionPaper paper={assignment.generatedPaper} />
      </section>
    );
  }

  // Draft / unknown state
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <p className="text-lg font-semibold text-[#101828]">
        Assignment is being prepared...
      </p>
    </div>
  );
}
