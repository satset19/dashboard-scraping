import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type JobStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';

export type JobSchedule = 'once' | 'hourly' | 'daily' | 'weekly' | 'monthly';

@Schema({ timestamps: true })
export class ScrapingJob extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  url: string;

  @Prop({ required: true, type: [Object] })
  selectors: Array<{
    name: string;
    selector: string;
    attribute?: string;
    type: 'text' | 'href' | 'src' | 'data';
  }>;

  @Prop({ type: String, enum: ['pending', 'running', 'completed', 'failed', 'cancelled'], default: 'pending' })
  status: JobStatus;

  @Prop({ type: String, enum: ['once', 'hourly', 'daily', 'weekly', 'monthly'], default: 'once' })
  schedule: JobSchedule;

  @Prop({ type: Date })
  scheduledAt?: Date;

  @Prop({ type: Date })
  startedAt?: Date;

  @Prop({ type: Date })
  completedAt?: Date;

  @Prop({ default: 1 })
  maxRetries: number;

  @Prop({ default: 0 })
  retryCount: number;

  @Prop({ type: String })
  errorMessage?: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: Boolean, default: false })
  handlePagination: boolean;

  @Prop({ type: String })
  paginationSelector?: string;

  @Prop({ default: 100 })
  maxPages: number;

  @Prop({ type: Number, default: 5000 })
  pageLoadTimeout: number;

  @Prop({ type: Number, default: 30000 })
  jobTimeout: number;

  @Prop({ required: true, ref: 'User' })
  userId: string;

  @Prop({ default: 0 })
  resultCount: number;

  @Prop({ type: Object })
  metadata?: Record<string, any>;
}

export const ScrapingJobSchema = SchemaFactory.createForClass(ScrapingJob);