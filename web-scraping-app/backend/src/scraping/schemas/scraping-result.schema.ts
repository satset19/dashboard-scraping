import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class ScrapingResult extends Document {
  @Prop({ required: true, ref: 'ScrapingJob' })
  jobId: string;

  @Prop({ required: true, type: Object })
  data: Record<string, any>;

  @Prop({ required: true })
  url: string;

  @Prop({ type: String })
  pageTitle?: string;

  @Prop({ type: Date })
  scrapedAt: Date;

  @Prop({ type: Object })
  metadata?: Record<string, any>;
}

export const ScrapingResultSchema = SchemaFactory.createForClass(ScrapingResult);