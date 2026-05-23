import { Request, Response, NextFunction } from 'express';
import Assignment from '../models/Assignment.js';
import { addGenerationJob } from '../services/queue.service.js';
import { redis } from '../config/redis.js';

export async function listAssignments(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const assignments = await Assignment.find()
      .sort({ createdAt: -1 })
      .select('-generatedPaper')
      .lean();

    res.json({
      success: true,
      count: assignments.length,
      data: assignments,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAssignment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    // Try cache first
    const cached = await redis.get(`paper:${id}`);
    if (cached) {
      const assignment = await Assignment.findById(id).lean();
      if (assignment) {
        res.json({
          success: true,
          data: {
            ...assignment,
            generatedPaper: JSON.parse(cached),
          },
          source: 'cache',
        });
        return;
      }
    }

    const assignment = await Assignment.findById(id).lean();
    if (!assignment) {
      res.status(404).json({
        success: false,
        error: 'Assignment not found',
      });
      return;
    }

    res.json({
      success: true,
      data: assignment,
      source: 'database',
    });
  } catch (error) {
    next(error);
  }
}

export async function createAssignment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const {
      title,
      subject,
      grade,
      dueDate,
      assignedDate,
      questionConfig,
      additionalInstructions,
    } = req.body;

    // Validate required fields
    if (!title || !subject || !grade || !dueDate || !questionConfig) {
      res.status(400).json({
        success: false,
        error: 'Missing required fields: title, subject, grade, dueDate, questionConfig',
      });
      return;
    }

    // Validate questionConfig structure
    if (
      !questionConfig.types ||
      !Array.isArray(questionConfig.types) ||
      questionConfig.types.length === 0
    ) {
      res.status(400).json({
        success: false,
        error: 'questionConfig.types must be a non-empty array',
      });
      return;
    }

    if (!questionConfig.questionsPerType || !questionConfig.marksPerType) {
      res.status(400).json({
        success: false,
        error: 'questionConfig must include questionsPerType and marksPerType',
      });
      return;
    }

    if (!questionConfig.difficultyDistribution) {
      res.status(400).json({
        success: false,
        error: 'questionConfig must include difficultyDistribution',
      });
      return;
    }

    const assignment = new Assignment({
      title,
      subject,
      grade,
      dueDate: new Date(dueDate),
      assignedDate: assignedDate ? new Date(assignedDate) : new Date(),
      questionConfig,
      additionalInstructions,
      status: 'draft',
    });

    await assignment.save();

    // Enqueue generation job
    const jobId = await addGenerationJob(assignment._id.toString());
    assignment.jobId = jobId;
    assignment.status = 'generating';
    await assignment.save();

    res.status(201).json({
      success: true,
      data: assignment,
      message: 'Assignment created and question paper generation started',
    });
  } catch (error) {
    next(error);
  }
}

export async function regenerateAssignment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    const assignment = await Assignment.findById(id);
    if (!assignment) {
      res.status(404).json({
        success: false,
        error: 'Assignment not found',
      });
      return;
    }

    // Clear previous paper and cache
    assignment.generatedPaper = undefined;
    assignment.status = 'generating';
    await assignment.save();
    await redis.del(`paper:${id}`);

    // Re-enqueue generation job
    const jobId = await addGenerationJob(id as string);
    assignment.jobId = jobId;
    await assignment.save();

    res.json({
      success: true,
      data: assignment,
      message: 'Regeneration started',
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteAssignment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    const assignment = await Assignment.findByIdAndDelete(id);
    if (!assignment) {
      res.status(404).json({
        success: false,
        error: 'Assignment not found',
      });
      return;
    }

    // Clean up cache
    await redis.del(`paper:${id}`);

    res.json({
      success: true,
      message: 'Assignment deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}

export async function uploadFile(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        error: 'No file uploaded',
      });
      return;
    }

    const filePath = req.file.path;
    const fileName = req.file.originalname;
    const fileSize = req.file.size;

    res.json({
      success: true,
      data: {
        filePath,
        fileName,
        fileSize,
        mimeType: req.file.mimetype,
      },
      message: 'File uploaded successfully',
    });
  } catch (error) {
    next(error);
  }
}
