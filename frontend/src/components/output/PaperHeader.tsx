import React from 'react';
import { GeneratedPaper } from '@/types';

interface PaperHeaderProps {
  paper: GeneratedPaper;
}

export function PaperHeader({ paper }: PaperHeaderProps) {
  return (
    <div className="paper-header">
      <h1 className="text-xl md:text-2xl font-bold text-[#101828] tracking-wide uppercase mb-2">{paper.schoolName}</h1>
      <div className="flex flex-wrap justify-center gap-x-8 gap-y-1 text-sm text-[#475467] mt-3">
        <span>Subject: <strong className="text-[#101828]">{paper.subject}</strong></span>
        <span>Class: <strong className="text-[#101828]">{paper.grade}</strong></span>
      </div>
      <div className="flex flex-wrap justify-center gap-x-8 gap-y-1 text-sm text-[#475467] mt-2">
        <span>Total Marks: <strong className="text-[#101828]">{paper.totalMarks}</strong></span>
        <span>Duration: <strong className="text-[#101828]">{paper.duration}</strong></span>
      </div>
    </div>
  );
}
