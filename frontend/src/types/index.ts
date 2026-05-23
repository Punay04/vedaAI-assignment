export type QuestionType = 'mcq' | 'short_answer' | 'long_answer' | 'numerical' | 'true_false' | 'fill_blanks';
export type DifficultyLevel = 'Easy' | 'Moderate' | 'Challenging';

export interface QuestionConfig {
  types: QuestionType[];
  questionsPerType: Record<string, number>;
  marksPerType: Record<string, number>;
  difficultyDistribution: { easy: number; medium: number; hard: number };
}

export interface GeneratedQuestion {
  number: number;
  text: string;
  difficulty: DifficultyLevel;
  marks: number;
  type: QuestionType;
  options?: string[];
}

export interface PaperSection {
  title: string;
  subtitle: string;
  instruction: string;
  questions: GeneratedQuestion[];
}

export interface GeneratedPaper {
  schoolName: string;
  subject: string;
  grade: string;
  totalMarks: number;
  duration: string;
  instructions: string[];
  sections: PaperSection[];
  answerKey: { number: number; answer: string }[];
}

export interface Assignment {
  _id: string;
  title: string;
  subject: string;
  grade: string;
  dueDate: string;
  assignedDate: string;
  questionConfig: QuestionConfig;
  additionalInstructions?: string;
  uploadedFilePath?: string;
  status: 'draft' | 'generating' | 'completed' | 'failed';
  generatedPaper?: GeneratedPaper;
  jobId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WSMessage {
  type: string;
  assignmentId?: string;
  progress?: number;
  message?: string;
  error?: string;
}

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  mcq: 'Multiple Choice',
  short_answer: 'Short Answer',
  long_answer: 'Long Answer',
  numerical: 'Numerical Problems',
  true_false: 'True / False',
  fill_blanks: 'Fill in the Blanks',
};

export const ALL_QUESTION_TYPES: QuestionType[] = ['mcq', 'short_answer', 'long_answer', 'numerical', 'true_false', 'fill_blanks'];
