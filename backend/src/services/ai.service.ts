import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config/env.js';
import type { IAssignment, GeneratedPaper, QuestionType } from '../types/index.js';

const genAI = new GoogleGenerativeAI(config.GEMINI_API_KEY);

const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  mcq: 'Multiple Choice Questions (MCQ)',
  short_answer: 'Short Answer Questions',
  long_answer: 'Long Answer Questions',
  numerical: 'Numerical Problems',
  true_false: 'True/False Questions',
  fill_blanks: 'Fill in the Blanks',
};

function buildPrompt(assignment: IAssignment): string {
  const { subject, grade, questionConfig, additionalInstructions } = assignment;
  const { types, questionsPerType, marksPerType, difficultyDistribution } = questionConfig;

  const sectionDetails = types
    .map((type) => {
      const count = questionsPerType[type] || 0;
      const marks = marksPerType[type] || 0;
      return `- ${QUESTION_TYPE_LABELS[type]}: ${count} questions, ${marks} marks each`;
    })
    .join('\n');

  const totalQuestions = types.reduce((sum, type) => sum + (questionsPerType[type] || 0), 0);
  const totalMarks = types.reduce(
    (sum, type) => sum + (questionsPerType[type] || 0) * (marksPerType[type] || 0),
    0
  );

  const prompt = `You are an expert academic question paper generator. Generate a complete, professional question paper with the following specifications:

**School:** Delhi Public School, Sector-4, Bokaro
**Subject:** ${subject}
**Grade/Class:** ${grade}
**Total Marks:** ${totalMarks}
**Total Questions:** ${totalQuestions}

**Question Type Breakdown:**
${sectionDetails}

**Difficulty Distribution:**
- Easy: ${difficultyDistribution.easy}%
- Medium/Moderate: ${difficultyDistribution.medium}%
- Hard/Challenging: ${difficultyDistribution.hard}%

${additionalInstructions ? `**Additional Instructions from Teacher:** ${additionalInstructions}` : ''}

**IMPORTANT RULES:**
1. Each MCQ must have exactly 4 options labeled (a), (b), (c), (d)
2. Questions should be age-appropriate for the specified grade
3. Questions should cover different topics within the subject
4. Difficulty levels must match the distribution specified
5. Every question must have a corresponding answer in the answer key
6. For True/False questions, clearly state "True" or "False" in the answer key
7. Group questions by type into sections (Section A, Section B, etc.)
8. Number all questions sequentially across sections
9. Provide clear section instructions

**You MUST respond with ONLY valid JSON (no markdown, no code fences, no extra text) matching this exact structure:**

{
  "schoolName": "Delhi Public School, Sector-4, Bokaro",
  "subject": "${subject}",
  "grade": "${grade}",
  "totalMarks": ${totalMarks},
  "duration": "3 Hours",
  "instructions": [
    "All questions are compulsory.",
    "Read each question carefully before answering.",
    "Marks for each question are indicated against it.",
    "Write neat and legible answers."
  ],
  "sections": [
    {
      "title": "Section A",
      "subtitle": "Multiple Choice Questions",
      "instruction": "Choose the correct option for each question.",
      "questions": [
        {
          "number": 1,
          "text": "Question text here?",
          "difficulty": "Easy",
          "marks": 1,
          "type": "mcq",
          "options": ["(a) Option 1", "(b) Option 2", "(c) Option 3", "(d) Option 4"]
        }
      ]
    }
  ],
  "answerKey": [
    {
      "number": 1,
      "answer": "Detailed answer here"
    }
  ]
}

Generate the complete paper now. Ensure difficulty values are exactly one of: "Easy", "Moderate", "Challenging". Ensure type values are exactly one of: "mcq", "short_answer", "long_answer", "numerical", "true_false", "fill_blanks". Only MCQ questions should have the "options" field.`;

  return prompt;
}

function validatePaper(paper: GeneratedPaper): boolean {
  if (!paper.schoolName || !paper.subject || !paper.grade) return false;
  if (typeof paper.totalMarks !== 'number' || paper.totalMarks <= 0) return false;
  if (!paper.duration) return false;
  if (!Array.isArray(paper.instructions) || paper.instructions.length === 0) return false;
  if (!Array.isArray(paper.sections) || paper.sections.length === 0) return false;
  if (!Array.isArray(paper.answerKey) || paper.answerKey.length === 0) return false;

  for (const section of paper.sections) {
    if (!section.title || !section.subtitle || !section.instruction) return false;
    if (!Array.isArray(section.questions) || section.questions.length === 0) return false;

    for (const q of section.questions) {
      if (!q.number || !q.text || !q.difficulty || !q.marks || !q.type) return false;
      if (!['Easy', 'Moderate', 'Challenging'].includes(q.difficulty)) return false;
      if (!['mcq', 'short_answer', 'long_answer', 'numerical', 'true_false', 'fill_blanks'].includes(q.type)) return false;
      if (q.type === 'mcq' && (!Array.isArray(q.options) || q.options.length < 2)) return false;
    }
  }

  for (const ak of paper.answerKey) {
    if (!ak.number || !ak.answer) return false;
  }

  return true;
}

function extractJSON(text: string): string {
  // Try to find JSON in the response - handle markdown code fences
  let cleaned = text.trim();

  // Remove markdown code fences
  const jsonMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    cleaned = jsonMatch[1].trim();
  }

  // Find the first { and last }
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.substring(firstBrace, lastBrace + 1);
  }

  return cleaned;
}

export async function generateQuestionPaper(
  assignment: IAssignment
): Promise<GeneratedPaper> {
  const prompt = buildPrompt(assignment);
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
      temperature: 0.7,
      topP: 0.9,
      topK: 40,
      maxOutputTokens: 8192,
    },
  });

  const MAX_RETRIES = 3;
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`🤖 AI generation attempt ${attempt}/${MAX_RETRIES}`);

      const result = await model.generateContent(prompt);
      const response = result.response;
      const text = response.text();

      if (!text) {
        throw new Error('Empty response from Gemini API');
      }

      const jsonStr = extractJSON(text);
      const paper: GeneratedPaper = JSON.parse(jsonStr);

      if (!validatePaper(paper)) {
        throw new Error('Generated paper failed validation');
      }

      // Ensure school name is correct
      paper.schoolName = 'Delhi Public School, Sector-4, Bokaro';

      console.log(`✅ Paper generated successfully on attempt ${attempt}`);
      return paper;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.error(`❌ Attempt ${attempt} failed:`, lastError.message);

      if (attempt < MAX_RETRIES) {
        const delay = Math.pow(2, attempt) * 1000;
        console.log(`⏳ Retrying in ${delay / 1000}s...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw new Error(
    `Failed to generate question paper after ${MAX_RETRIES} attempts: ${lastError?.message}`
  );
}
