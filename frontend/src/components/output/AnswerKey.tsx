'use client';
import React, { useState } from 'react';

interface AnswerKeyProps {
  answers: { number: number; answer: string }[];
}

export function AnswerKey({ answers }: AnswerKeyProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (!answers || answers.length === 0) return null;

  return (
    <div className="answer-key">
      <button className="answer-key__title" onClick={() => setIsOpen(!isOpen)}>
        📝 Answer Key
        <span className="text-sm transition-transform duration-200" style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0)' }}>▼</span>
      </button>
      {isOpen && (
        <div className="animate-[fadeIn_200ms_ease]">
          {answers.map((a) => (
            <div key={a.number} className="answer-key__item">
              <strong>Q{a.number}.</strong> {a.answer}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
