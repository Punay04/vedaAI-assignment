'use client';
import React from 'react';
import { QUESTION_TYPE_LABELS, QuestionType } from '@/types';

interface QuestionTypeRowProps {
  typeName: QuestionType;
  questions: number;
  marks: number;
  onQuestionsChange: (count: number) => void;
  onMarksChange: (marks: number) => void;
  onRemove: () => void;
}

export function QuestionTypeRow({ typeName, questions, marks, onQuestionsChange, onMarksChange, onRemove }: QuestionTypeRowProps) {
  return (
    <div className="question-type-row">
      <span className="question-type-row__label">{QUESTION_TYPE_LABELS[typeName]}</span>

      <div className="flex items-center gap-4">
        <div className="flex flex-col items-center gap-1">
          <span className="text-[10px] text-[#98A2B3] uppercase tracking-wide">Questions</span>
          <div className="counter">
            <button className="counter__btn" onClick={() => onQuestionsChange(questions - 1)} disabled={questions <= 1}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            </button>
            <span className="counter__value">{questions}</span>
            <button className="counter__btn" onClick={() => onQuestionsChange(questions + 1)} disabled={questions >= 50}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center gap-1">
          <span className="text-[10px] text-[#98A2B3] uppercase tracking-wide">Marks</span>
          <div className="counter">
            <button className="counter__btn" onClick={() => onMarksChange(marks - 1)} disabled={marks <= 1}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            </button>
            <span className="counter__value">{marks}</span>
            <button className="counter__btn" onClick={() => onMarksChange(marks + 1)} disabled={marks >= 20}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            </button>
          </div>
        </div>
      </div>

      <button
        onClick={onRemove}
        className="w-8 h-8 flex items-center justify-center rounded-lg text-[#98A2B3] hover:bg-[#FEF3F2] hover:text-[#D92D20] transition cursor-pointer flex-shrink-0"
        aria-label="Remove question type"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
  );
}
