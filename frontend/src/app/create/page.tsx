"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import useAssignmentStore from "@/store/useAssignmentStore";
import { createAssignment, uploadFile } from "@/lib/api";
import { useToast } from "@/components/ui/Toast";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { StepIndicator } from "@/components/create/StepIndicator";
import { FileUpload } from "@/components/create/FileUpload";
import { QuestionTypeRow } from "@/components/create/QuestionTypeRow";
import { ALL_QUESTION_TYPES, QUESTION_TYPE_LABELS } from "@/types";

export default function CreatePage() {
  const router = useRouter();
  const { addToast } = useToast();
  const {
    formData,
    currentStep,
    updateFormField,
    nextStep,
    prevStep,
    addQuestionType,
    removeQuestionType,
    setQuestionsForType,
    setMarksForType,
    getTotalQuestions,
    getTotalMarks,
    resetForm,
  } = useAssignmentStore();

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [showTypeSelector, setShowTypeSelector] = useState(false);

  const availableTypes = ALL_QUESTION_TYPES.filter(
    (t) => !formData.questionTypes.includes(t),
  );
  const difficultySum =
    formData.difficultyDistribution.easy +
    formData.difficultyDistribution.medium +
    formData.difficultyDistribution.hard;

  const validateStep1 = (): boolean => {
    const e: Record<string, string> = {};
    if (!formData.title.trim()) e.title = "Title is required";
    if (!formData.subject.trim()) e.subject = "Subject is required";
    if (!formData.grade) e.grade = "Please select a class";
    if (!formData.dueDate) e.dueDate = "Due date is required";
    else if (new Date(formData.dueDate) < new Date(new Date().toDateString()))
      e.dueDate = "Due date must be today or later";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateStep2 = (): boolean => {
    const e: Record<string, string> = {};
    if (formData.questionTypes.length === 0)
      e.types = "Select at least one question type";
    if (difficultySum !== 100)
      e.difficulty = `Difficulty must sum to 100% (currently ${difficultySum}%)`;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (currentStep === 1 && !validateStep1()) return;
    if (currentStep === 2 && !validateStep2()) return;
    setErrors({});
    nextStep();
  };

  const handleGenerate = async () => {
    setSubmitting(true);
    try {
      let filePath = formData.uploadedFilePath;
      if (formData.uploadedFile) {
        const res = await uploadFile(formData.uploadedFile);
        filePath = res.filePath;
      }

      const data = {
        title: formData.title,
        subject: formData.subject,
        grade: formData.grade,
        dueDate: formData.dueDate,
        assignedDate: new Date().toISOString(),
        questionConfig: {
          types: formData.questionTypes,
          questionsPerType: formData.questionsPerType,
          marksPerType: formData.marksPerType,
          difficultyDistribution: formData.difficultyDistribution,
        },
        additionalInstructions: formData.additionalInstructions,
        uploadedFilePath: filePath,
        status: "draft" as const,
      };

      const result = await createAssignment(data);
      addToast(
        "success",
        "Assignment Created",
        "AI is generating your assessment...",
      );
      resetForm();
      router.push(`/assignment/${result._id}`);
    } catch (err) {
      addToast(
        "error",
        "Error",
        err instanceof Error ? err.message : "Failed to create assignment",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="create-page">
      <div className="create-heading">
        <span className="dashboard-heading__dot" />
        <div>
          <h1>Create Assignment</h1>
          <p>Set up a new assignment for your students</p>
        </div>
      </div>

      <StepIndicator currentStep={currentStep} />

      <div className="create-card">
        <div className="create-card__header">
          <h2>Assignment Details</h2>
          <p>Basic information about your assignment</p>
        </div>

        {currentStep === 1 && (
          <div className="create-section">
            <Input
              label="Assignment Title"
              placeholder="e.g. Quiz on Electricity"
              value={formData.title}
              onChange={(e) => updateFormField("title", e.target.value)}
              error={errors.title}
            />
            <div className="create-two-col">
              <Input
                label="Subject"
                placeholder="e.g. English"
                value={formData.subject}
                onChange={(e) => updateFormField("subject", e.target.value)}
                error={errors.subject}
              />
              <div className="flex flex-col gap-1 w-full">
                <label className="text-sm font-bold text-[#34363a]">
                  Class / Grade
                </label>
                <select
                  value={formData.grade}
                  onChange={(e) => updateFormField("grade", e.target.value)}
                  className={`figma-input ${errors.grade ? "figma-input--error" : ""}`}
                >
                  <option value="">Select a class</option>
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={`Class ${i + 1}`}>
                      Class {i + 1}
                    </option>
                  ))}
                </select>
                {errors.grade && (
                  <span className="text-xs text-[#D92D20]">{errors.grade}</span>
                )}
              </div>
            </div>
            <Input
              label="Due Date"
              type="date"
              value={formData.dueDate}
              onChange={(e) => updateFormField("dueDate", e.target.value)}
              error={errors.dueDate}
              min={new Date().toISOString().split("T")[0]}
            />
          </div>
        )}

        {currentStep === 2 && (
          <div className="create-section">
            <div className="question-config-head">
              <span>Question Type</span>
              <span>No. of Questions</span>
              <span>Marks</span>
            </div>
            {formData.questionTypes.map((type) => (
              <QuestionTypeRow
                key={type}
                typeName={type}
                questions={formData.questionsPerType[type] || 5}
                marks={formData.marksPerType[type] || 2}
                onQuestionsChange={(n) => setQuestionsForType(type, n)}
                onMarksChange={(m) => setMarksForType(type, m)}
                onRemove={() => removeQuestionType(type)}
              />
            ))}
            {errors.types && (
              <span className="text-xs text-[#D92D20] mt-1">
                {errors.types}
              </span>
            )}

            {availableTypes.length > 0 && (
              <div className="relative mt-4">
                <button
                  onClick={() => setShowTypeSelector(!showTypeSelector)}
                  className="add-question-type"
                >
                  <span>+</span> Add Question Type
                </button>
                {showTypeSelector && (
                  <>
                    <div
                      className="fixed inset-0 z-[9]"
                      onClick={() => setShowTypeSelector(false)}
                    />
                    <div className="type-selector-menu">
                      {availableTypes.map((type) => (
                        <button
                          key={type}
                          onClick={() => {
                            addQuestionType(type);
                            setShowTypeSelector(false);
                          }}
                        >
                          {QUESTION_TYPE_LABELS[type]}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            <div className="create-summary">
              <span>
                Total Questions : <strong>{getTotalQuestions()}</strong>
              </span>
              <span>
                Total Marks : <strong>{getTotalMarks()}</strong>
              </span>
            </div>

            <div className="difficulty-card">
              <h3>Difficulty Distribution</h3>
              <div className="grid grid-cols-3 gap-3">
                <input
                  aria-label="Easy percent"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.difficultyDistribution.easy}
                  onChange={(e) =>
                    updateFormField("difficultyDistribution", {
                      ...formData.difficultyDistribution,
                      easy: parseInt(e.target.value) || 0,
                    })
                  }
                />
                <input
                  aria-label="Medium percent"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.difficultyDistribution.medium}
                  onChange={(e) =>
                    updateFormField("difficultyDistribution", {
                      ...formData.difficultyDistribution,
                      medium: parseInt(e.target.value) || 0,
                    })
                  }
                />
                <input
                  aria-label="Hard percent"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.difficultyDistribution.hard}
                  onChange={(e) =>
                    updateFormField("difficultyDistribution", {
                      ...formData.difficultyDistribution,
                      hard: parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>
              {errors.difficulty && (
                <span className="text-xs text-[#D92D20] mt-2 block">
                  {errors.difficulty}
                </span>
              )}
              {!errors.difficulty && (
                <span className="text-xs text-[#7c7f84] mt-2 block">
                  Easy / Medium / Hard must total 100%. Current: {difficultySum}
                  %
                </span>
              )}
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="create-section">
            <FileUpload
              file={formData.uploadedFile}
              onFileSelect={(f) => updateFormField("uploadedFile", f)}
            />
            <p className="upload-helper">
              Upload images of your preferred document/image
            </p>
            <Textarea
              label="Additional Information (For better output)"
              placeholder="e.g Generate a question paper for 3 hour exam duration..."
              value={formData.additionalInstructions}
              onChange={(e) =>
                updateFormField("additionalInstructions", e.target.value)
              }
              autoResize
              showCharCount
              maxLength={1000}
            />
          </div>
        )}
      </div>

      <div className="create-nav">
        {currentStep > 1 ? (
          <Button
            variant="secondary"
            onClick={prevStep}
            icon={
              <svg
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            }
          >
            Previous
          </Button>
        ) : (
          <div />
        )}
        {currentStep < 3 ? (
          <Button onClick={handleNext}>
            Next{" "}
            <svg
              className="ml-1"
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Button>
        ) : (
          <Button onClick={handleGenerate} loading={submitting}>
            Generate Assessment{" "}
            <svg
              className="ml-1"
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Button>
        )}
      </div>
    </section>
  );
}
