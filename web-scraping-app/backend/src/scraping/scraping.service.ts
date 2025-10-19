import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';
import { ScrapingJob } from './schemas/scraping-job.schema';
import { ScrapingResult } from './schemas/scraping-result.schema';
import { CreateScrapingJobDto } from './dto/create-scraping-job.dto';
import { UsersService } from '../users/users.service';

@Injectable()
export class ScrapingService {
  constructor(
    @InjectModel('ScrapingJob') private jobModel: Model<ScrapingJob>,
    @InjectModel('ScrapingResult') private resultModel: Model<ScrapingResult>,
    private readonly usersService: UsersService,
    @InjectQueue('scraping') private scrapingQueue: Queue,
  ) {}

  async createJob(userId: string, createJobDto: CreateScrapingJobDto): Promise<ScrapingJob> {
    const canCreate = await this.usersService.canCreateJob(userId);
    if (!canCreate) {
      throw new ForbiddenException('Job quota exceeded');
    }

    const job = new this.jobModel({
      ...createJobDto,
      userId,
      status: 'pending',
    });

    await this.usersService.incrementJobCount(userId);

    const savedJob = await job.save();

    if (createJobDto.schedule === 'once') {
      await this.queueJob(savedJob);
    }

    return savedJob;
  }

  async getUserJobs(userId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const jobs = await this.jobModel
      .find({ userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('userId', 'name email');

    const total = await this.jobModel.countDocuments({ userId });

    return {
      jobs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getJobById(jobId: string, userId: string): Promise<ScrapingJob> {
    const job = await this.jobModel.findById(jobId).populate('userId', 'name email');

    if (!job) {
      throw new NotFoundException('Job not found');
    }

    if (job.userId.toString() !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return job;
  }

  async getJobResults(
    jobId: string,
    userId: string,
    page = 1,
    limit = 50
  ): Promise<{ results: ScrapingResult[]; total: number; page: number; limit: number }> {
    const job = await this.getJobById(jobId, userId);

    const skip = (page - 1) * limit;

    const results = await this.resultModel
      .find({ jobId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await this.resultModel.countDocuments({ jobId });

    return {
      results,
      total,
      page,
      limit,
    };
  }

  async updateJob(jobId: string, userId: string, updateData: Partial<ScrapingJob>): Promise<ScrapingJob> {
    const job = await this.getJobById(jobId, userId);

    if (job.status === 'running') {
      throw new ForbiddenException('Cannot update a running job');
    }

    Object.assign(job, updateData);
    return job.save();
  }

  async cancelJob(jobId: string, userId: string): Promise<void> {
    const job = await this.getJobById(jobId, userId);

    if (job.status === 'completed' || job.status === 'cancelled') {
      throw new ForbiddenException('Job is already completed or cancelled');
    }

    await this.jobModel.findByIdAndUpdate(jobId, {
      status: 'cancelled',
      completedAt: new Date(),
    });

    try {
      const queuedJobs = await this.scrapingQueue.getJobs(['waiting', 'delayed']);
      const jobToRemove = queuedJobs.find(j => j.data._id.toString() === jobId);

      if (jobToRemove) {
        await jobToRemove.remove();
      }
    } catch (error) {
      console.error('Error removing job from queue:', error);
    }
  }

  async deleteJob(jobId: string, userId: string): Promise<void> {
    const job = await this.getJobById(jobId, userId);

    if (job.status === 'running') {
      throw new ForbiddenException('Cannot delete a running job');
    }

    await this.resultModel.deleteMany({ jobId });
    await this.jobModel.findByIdAndDelete(jobId);
  }

  async rerunJob(jobId: string, userId: string): Promise<ScrapingJob> {
    const job = await this.getJobById(jobId, userId);

    if (job.status === 'running') {
      throw new ForbiddenException('Job is already running');
    }

    const updatedJob = await this.jobModel.findByIdAndUpdate(
      jobId,
      {
        status: 'pending',
        startedAt: undefined,
        completedAt: undefined,
        errorMessage: undefined,
        retryCount: 0,
        resultCount: 0,
      },
      { new: true }
    );

    if (updatedJob) {
      await this.queueJob(updatedJob);
      return updatedJob;
    } else {
      throw new NotFoundException('Job not found');
    }
  }

  private async queueJob(job: ScrapingJob): Promise<void> {
    const delay = job.scheduledAt
      ? job.scheduledAt.getTime() - Date.now()
      : 0;

    await this.scrapingQueue.add(
      'process-scraping-job',
      job.toJSON(),
      {
        delay: delay > 0 ? delay : undefined,
        attempts: job.maxRetries + 1,
        backoff: {
          type: 'exponential',
          delay: 5000,
        },
      }
    );
  }

  async getJobsStats(userId: string) {
    const stats = await this.jobModel.aggregate([
      { $match: { userId: userId.toString() } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const result: any = {
      total: 0,
      pending: 0,
      running: 0,
      completed: 0,
      failed: 0,
      cancelled: 0,
    };

    stats.forEach(stat => {
      result[stat._id] = stat.count;
      result.total += stat.count;
    });

    return result;
  }
}
