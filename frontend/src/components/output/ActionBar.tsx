"use client";
import React from "react";
import { Button } from "@/components/ui/Button";

interface ActionBarProps {
  status: string;
  onDownload: () => void;
  onRegenerate: () => void;
  loading?: boolean;
}

export function ActionBar({
  onDownload,
  onRegenerate,
  loading,
}: ActionBarProps) {
  return (
    <div className="action-bar no-print">
      <div className="action-bar__message">
        <h2>
          Certainly, Lakshya! Here are customized Question Paper for your CBSE
          Grade 8 Science classes on the NCERT chapters:
        </h2>
        <div className="action-bar__buttons">
          <Button
            variant="secondary"
            onClick={onDownload}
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
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            }
          >
            Download as PDF
          </Button>
          <button
            className="action-bar__regen"
            onClick={onRegenerate}
            disabled={loading}
          >
            {loading ? "Regenerating..." : "Regenerate"}
          </button>
        </div>
      </div>
    </div>
  );
}
