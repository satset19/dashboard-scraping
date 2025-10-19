import { Processor, Process } from '@nestjs/bull';
import type { Job } from 'bull';
import { ScrapingWorkerService } from './scraping-worker.service';
import { ScrapingJob } from './schemas/scraping-job.schema';

@Processor('scraping')
export class ScrapingProcessor {
  constructor(private readonly scrapingWorkerService: ScrapingWorkerService) {}

  @Process('process-scraping-job')
  async handleScrapingJob(job: Job<ScrapingJob>) {
    await this.scrapingWorkerService.processScrapingJob(job);
  }
}