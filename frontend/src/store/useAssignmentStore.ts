import { create } from 'zustand';
import { Assignment, QuestionType } from '@/types';

interface FormData {
  title: string;
  subject: string;
  grade: string;
  dueDate: string;
  questionTypes: QuestionType[];
  questionsPerType: Record<string, number>;
  marksPerType: Record<string, number>;
  difficultyDistribution: { easy: number; medium: number; hard: number };
  uploadedFile: File | null;
  uploadedFilePath: string;
  additionalInstructions: string;
}

const defaultFormData: FormData = {
  title: '',
  subject: '',
  grade: '',
  dueDate: '',
  questionTypes: ['short_answer'],
  questionsPerType: { short_answer: 5 },
  marksPerType: { short_answer: 2 },
  difficultyDistribution: { easy: 40, medium: 40, hard: 20 },
  uploadedFile: null,
  uploadedFilePath: '',
  additionalInstructions: '',
};

interface AssignmentState {
  formData: FormData;
  currentStep: number;
  assignments: Assignment[];
  currentAssignment: Assignment | null;
  generationStatus: 'idle' | 'queued' | 'processing' | 'completed' | 'failed';
  generationProgress: number;
  generationMessage: string;

  updateFormField: <K extends keyof FormData>(field: K, value: FormData[K]) => void;
  resetForm: () => void;
  setCurrentStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  setAssignments: (assignments: Assignment[]) => void;
  setCurrentAssignment: (assignment: Assignment | null) => void;
  setGenerationStatus: (status: 'idle' | 'queued' | 'processing' | 'completed' | 'failed') => void;
  setGenerationProgress: (progress: number, message: string) => void;
  addQuestionType: (type: QuestionType) => void;
  removeQuestionType: (type: QuestionType) => void;
  setQuestionsForType: (type: string, count: number) => void;
  setMarksForType: (type: string, marks: number) => void;
  getTotalQuestions: () => number;
  getTotalMarks: () => number;
}

const useAssignmentStore = create<AssignmentState>((set, get) => ({
  formData: { ...defaultFormData },
  currentStep: 1,
  assignments: [],
  currentAssignment: null,
  generationStatus: 'idle',
  generationProgress: 0,
  generationMessage: '',

  updateFormField: (field, value) =>
    set((state) => ({ formData: { ...state.formData, [field]: value } })),

  resetForm: () => set({ formData: { ...defaultFormData }, currentStep: 1 }),

  setCurrentStep: (step) => set({ currentStep: step }),
  nextStep: () => set((state) => ({ currentStep: Math.min(state.currentStep + 1, 3) })),
  prevStep: () => set((state) => ({ currentStep: Math.max(state.currentStep - 1, 1) })),

  setAssignments: (assignments) => set({ assignments }),
  setCurrentAssignment: (assignment) => set({ currentAssignment: assignment }),
  setGenerationStatus: (status) => set({ generationStatus: status }),
  setGenerationProgress: (progress, message) => set({ generationProgress: progress, generationMessage: message }),

  addQuestionType: (type) =>
    set((state) => {
      if (state.formData.questionTypes.includes(type)) return state;
      return {
        formData: {
          ...state.formData,
          questionTypes: [...state.formData.questionTypes, type],
          questionsPerType: { ...state.formData.questionsPerType, [type]: 5 },
          marksPerType: { ...state.formData.marksPerType, [type]: 2 },
        },
      };
    }),

  removeQuestionType: (type) =>
    set((state) => {
      const questionTypes = state.formData.questionTypes.filter((t) => t !== type);
      const questionsPerType = { ...state.formData.questionsPerType };
      const marksPerType = { ...state.formData.marksPerType };
      delete questionsPerType[type];
      delete marksPerType[type];
      return { formData: { ...state.formData, questionTypes, questionsPerType, marksPerType } };
    }),

  setQuestionsForType: (type, count) =>
    set((state) => ({
      formData: {
        ...state.formData,
        questionsPerType: { ...state.formData.questionsPerType, [type]: Math.max(1, count) },
      },
    })),

  setMarksForType: (type, marks) =>
    set((state) => ({
      formData: {
        ...state.formData,
        marksPerType: { ...state.formData.marksPerType, [type]: Math.max(1, marks) },
      },
    })),

  getTotalQuestions: () => {
    const { questionsPerType } = get().formData;
    return Object.values(questionsPerType).reduce((sum, n) => sum + n, 0);
  },

  getTotalMarks: () => {
    const { questionsPerType, marksPerType } = get().formData;
    return Object.keys(questionsPerType).reduce(
      (sum, type) => sum + (questionsPerType[type] || 0) * (marksPerType[type] || 0),
      0
    );
  },
}));

export default useAssignmentStore;
