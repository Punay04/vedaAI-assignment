import React from 'react';

interface StepIndicatorProps {
  currentStep: number;
}

const steps = ['Basic Info', 'Questions', 'Material'];

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <div className="step-indicator">
      {steps.map((label, i) => {
        const stepNum = i + 1;
        const isActive = stepNum === currentStep;
        const isCompleted = stepNum < currentStep;

        return (
          <React.Fragment key={label}>
            <div className="step-indicator__step">
              <div className={`step-indicator__circle ${isActive ? 'step-indicator__circle--active' : ''} ${isCompleted ? 'step-indicator__circle--completed' : ''}`}>
                {isCompleted ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : stepNum}
              </div>
              <span className={`step-indicator__label ${isActive ? 'step-indicator__label--active' : ''} ${isCompleted ? 'step-indicator__label--active' : ''}`}>{label}</span>
            </div>
            {i < steps.length - 1 && (
              <div className={`step-indicator__line ${isCompleted ? 'step-indicator__line--completed' : ''}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
