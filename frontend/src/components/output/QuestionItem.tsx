import React from 'react';
import { GeneratedQuestion } from '@/types';
import { DifficultyBadge } from './DifficultyBadge';

interface QuestionItemProps {
  question: GeneratedQuestion;
}

const optionLabels = ['(a)', '(b)', '(c)', '(d)', '(e)', '(f)'];

export function QuestionItem({ question }: QuestionItemProps) {
  return (
    <div className="question-item">
      <div className="question-item__header">
        <span className="question-item__number">Q{question.number}.</span>
        <DifficultyBadge difficulty={question.difficulty} />
        <span className="question-item__text">{question.text}</span>
        <span className="question-item__marks">[{question.marks} {question.marks === 1 ? 'Mark' : 'Marks'}]</span>
      </div>
      {question.options && question.options.length > 0 && (
        <div className="question-item__options">
          {question.options.map((opt, i) => (
            <div key={i} className="flex items-baseline gap-2">
              <span className="text-[#98A2B3] font-medium">{optionLabels[i] || `(${i + 1})`}</span>
              <span>{opt}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
