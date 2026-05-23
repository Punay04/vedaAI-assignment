import mongoose, { Schema, Document, Model } from 'mongoose';
import type { IAssignment, QuestionConfig, GeneratedPaper, GeneratedQuestion, PaperSection } from '../types/index.js';

export interface IAssignmentDocument extends Omit<IAssignment, '_id'>, Document {}

const GeneratedQuestionSchema = new Schema<GeneratedQuestion>(
  {
    number: { type: Number, required: true },
    text: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ['Easy', 'Moderate', 'Challenging'],
      required: true,
    },
    marks: { type: Number, required: true },
    type: {
      type: String,
      enum: ['mcq', 'short_answer', 'long_answer', 'numerical', 'true_false', 'fill_blanks'],
      required: true,
    },
    options: { type: [String], default: undefined },
  },
  { _id: false }
);

const PaperSectionSchema = new Schema<PaperSection>(
  {
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    instruction: { type: String, required: true },
    questions: { type: [GeneratedQuestionSchema], required: true },
  },
  { _id: false }
);

const AnswerKeyEntrySchema = new Schema(
  {
    number: { type: Number, required: true },
    answer: { type: String, required: true },
  },
  { _id: false }
);

const GeneratedPaperSchema = new Schema<GeneratedPaper>(
  {
    schoolName: { type: String, required: true },
    subject: { type: String, required: true },
    grade: { type: String, required: true },
    totalMarks: { type: Number, required: true },
    duration: { type: String, required: true },
    instructions: { type: [String], required: true },
    sections: { type: [PaperSectionSchema], required: true },
    answerKey: { type: [AnswerKeyEntrySchema], required: true },
  },
  { _id: false }
);

const QuestionConfigSchema = new Schema<QuestionConfig>(
  {
    types: {
      type: [String],
      enum: ['mcq', 'short_answer', 'long_answer', 'numerical', 'true_false', 'fill_blanks'],
      required: true,
      validate: {
        validator: (v: string[]) => v.length > 0,
        message: 'At least one question type is required',
      },
    },
    questionsPerType: {
      type: Map,
      of: Number,
      required: true,
    },
    marksPerType: {
      type: Map,
      of: Number,
      required: true,
    },
    difficultyDistribution: {
      type: new Schema(
        {
          easy: { type: Number, required: true, min: 0, max: 100 },
          medium: { type: Number, required: true, min: 0, max: 100 },
          hard: { type: Number, required: true, min: 0, max: 100 },
        },
        { _id: false }
      ),
      required: true,
    },
  },
  { _id: false }
);

const AssignmentSchema = new Schema<IAssignmentDocument>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
    },
    grade: {
      type: String,
      required: [true, 'Grade is required'],
      trim: true,
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
    },
    assignedDate: {
      type: Date,
      required: [true, 'Assigned date is required'],
      default: Date.now,
    },
    questionConfig: {
      type: QuestionConfigSchema,
      required: [true, 'Question configuration is required'],
    },
    additionalInstructions: {
      type: String,
      trim: true,
      maxlength: [2000, 'Additional instructions cannot exceed 2000 characters'],
    },
    uploadedFilePath: {
      type: String,
    },
    status: {
      type: String,
      enum: ['draft', 'generating', 'completed', 'failed'],
      default: 'draft',
    },
    generatedPaper: {
      type: GeneratedPaperSchema,
      default: undefined,
    },
    jobId: {
      type: String,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id;
        delete (ret as Record<string, unknown>).__v;
        return ret;
      },
    },
  }
);

AssignmentSchema.index({ status: 1 });
AssignmentSchema.index({ createdAt: -1 });
AssignmentSchema.index({ subject: 1, grade: 1 });

const Assignment: Model<IAssignmentDocument> = mongoose.model<IAssignmentDocument>(
  'Assignment',
  AssignmentSchema
);

export default Assignment;
