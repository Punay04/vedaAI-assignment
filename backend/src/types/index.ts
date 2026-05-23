export interface QuestionConfig {
  types: QuestionType[];
  questionsPerType: Record<string, number>;
  marksPerType: Record<string, number>;
  difficultyDistribution: { easy: number; medium: number; hard: number };
}

export type QuestionType =
  | 'mcq'
  | 'short_answer'
  | 'long_answer'
  | 'numerical'
  | 'true_false'
  | 'fill_blanks';

export type DifficultyLevel = 'Easy' | 'Moderate' | 'Challenging';

export interface GeneratedQuestion {
  number: number;
  text: string;
  difficulty: DifficultyLevel;
  marks: number;
  type: QuestionType;
  options?: string[]; // for MCQ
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

export interface IAssignment {
  _id?: string;
  title: string;
  subject: string;
  grade: string;
  dueDate: Date;
  assignedDate: Date;
  questionConfig: QuestionConfig;
  additionalInstructions?: string;
  uploadedFilePath?: string;
  status: 'draft' | 'generating' | 'completed' | 'failed';
  generatedPaper?: GeneratedPaper;
  jobId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface WSMessage {
  type:
    | 'generation:started'
    | 'generation:progress'
    | 'generation:completed'
    | 'generation:failed'
    | 'subscribe'
    | 'unsubscribe';
  assignmentId?: string;
  progress?: number;
  message?: string;
  error?: string;
}
