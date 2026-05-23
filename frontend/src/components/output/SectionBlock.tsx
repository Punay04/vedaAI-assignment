import React from 'react';
import { PaperSection } from '@/types';
import { QuestionItem } from './QuestionItem';

interface SectionBlockProps {
  section: PaperSection;
}

export function SectionBlock({ section }: SectionBlockProps) {
  return (
    <div className="section-block">
      <div className="mb-4">
        <h2 className="text-lg font-bold text-[#101828] pb-2 border-b-2 border-[#3B82F6] inline-block">{section.title}</h2>
        {section.subtitle && <p className="text-sm text-[#475467] italic mt-1.5">{section.subtitle}</p>}
        {section.instruction && <p className="text-xs text-[#98A2B3] italic mt-1">{section.instruction}</p>}
      </div>
      <div>
        {section.questions.map((q) => (
          <QuestionItem key={q.number} question={q} />
        ))}
      </div>
    </div>
  );
}
