import React from 'react';
import { GeneratedPaper } from '@/types';
import { PaperHeader } from './PaperHeader';
import { SectionBlock } from './SectionBlock';
import { AnswerKey } from './AnswerKey';

interface QuestionPaperProps {
  paper: GeneratedPaper;
}

export function QuestionPaper({ paper }: QuestionPaperProps) {
  return (
    <div className="paper-container">
      <PaperHeader paper={paper} />

      {/* Student Info */}
      <div className="student-info">
        <div className="student-info__field">
          <span className="student-info__label">Name:</span>
          <span className="student-info__line" />
        </div>
        <div className="student-info__field">
          <span className="student-info__label">Roll No:</span>
          <span className="student-info__line" />
        </div>
        <div className="student-info__field">
          <span className="student-info__label">Section:</span>
          <span className="student-info__line" />
        </div>
      </div>

      {/* General Instructions */}
      {paper.instructions && paper.instructions.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-[#101828] mb-2">General Instructions:</h3>
          <ol className="list-decimal list-inside text-sm text-[#475467] space-y-1">
            {paper.instructions.map((inst, i) => (
              <li key={i}>{inst}</li>
            ))}
          </ol>
        </div>
      )}

      {/* Sections */}
      {paper.sections.map((section, i) => (
        <SectionBlock key={i} section={section} />
      ))}

      {/* End */}
      <div className="paper-end">— End of Question Paper —</div>

      {/* Answer Key */}
      <AnswerKey answers={paper.answerKey} />
    </div>
  );
}
