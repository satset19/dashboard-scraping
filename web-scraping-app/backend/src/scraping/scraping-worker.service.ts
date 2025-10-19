import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import type { Job } from 'bull';
import { ConfigService } from '../config/config.service';
import { ScrapingJob } from './schemas/scraping-job.schema';
import { ScrapingResult } from './schemas/scraping-result.schema';
import { chromium, Browser, Page } from 'playwright';

@Injectable()
export class ScrapingWorkerService {
  private readonly logger = new Logger(ScrapingWorkerService.name);

  constructor(
    @InjectModel(ScrapingJob.name) private jobModel: Model<ScrapingJob>,
    @InjectModel(ScrapingResult.name) private resultModel: Model<ScrapingResult>,
    private readonly configService: ConfigService,
  ) {}

  async processScrapingJob(job: Job<ScrapingJob>) {
    const scrapingJob = job.data as ScrapingJob & { _id: { toString(): string } };
    this.logger.log(`Processing scraping job: ${scrapingJob.name} (${scrapingJob._id})`);

    let browser: Browser | null = null;
    let page: Page | null = null;

    try {
      await this.updateJobStatus(scrapingJob._id.toString(), 'running');

      browser = await chromium.launch({
        headless: this.configService.playwrightHeadless,
      });

      page = await browser.newPage();
      await page.setDefaultTimeout(scrapingJob.pageLoadTimeout);

      const results = [];
      let currentPage = 1;
      let hasNextPage = true;

      while (hasNextPage && currentPage <= scrapingJob.maxPages) {
        this.logger.log(`Scraping page ${currentPage} of ${scrapingJob.url}`);

        await page.goto(scrapingJob.url, {
          waitUntil: 'networkidle',
          timeout: scrapingJob.pageLoadTimeout
        });

        const pageResults = await this.extractDataFromPage(page, scrapingJob.selectors);
        results.push(...pageResults);

        if (scrapingJob.handlePagination && scrapingJob.paginationSelector) {
          hasNextPage = await this.handlePagination(page, scrapingJob.paginationSelector);
          currentPage++;
        } else {
          hasNextPage = false;
        }
      }

      await this.saveResults(scrapingJob._id.toString(), results);
      await this.updateJobStatus(scrapingJob._id.toString(), 'completed', results.length);

      this.logger.log(`Job completed successfully. Scraped ${results.length} items.`);

    } catch (error) {
      this.logger.error(`Job failed: ${error.message}`, error.stack);
      await this.updateJobStatus(scrapingJob._id.toString(), 'failed', 0, error.message);
      throw error; // Re-throw to let Bull handle retries
    } finally {
      if (page) await page.close();
      if (browser) await browser.close();
    }
  }

  private async extractDataFromPage(page: Page, selectors: any[]) {
    return page.evaluate((selectors) => {
      const results = [];

      const elements = document.querySelectorAll(selectors[0]?.selector || 'body');

      elements.forEach((element) => {
        const item: any = {};

        selectors.forEach((selectorConfig) => {
          const el = element.querySelector(selectorConfig.selector);
          if (el) {
            switch (selectorConfig.type) {
              case 'text':
                item[selectorConfig.name] = el.textContent?.trim() || '';
                break;
              case 'href':
                item[selectorConfig.name] = (el as HTMLAnchorElement).href || '';
                break;
              case 'src':
                item[selectorConfig.name] = (el as HTMLImageElement).src || '';
                break;
              case 'data':
                item[selectorConfig.name] = selectorConfig.attribute
                  ? el.getAttribute(selectorConfig.attribute)
                  : el.textContent?.trim() || '';
                break;
            }
          }
        });

        if (Object.keys(item).length > 0) {
          (results as any[]).push(item);
        }
      });

      return results;
    }, selectors);
  }

  private async handlePagination(page: Page, paginationSelector: string): Promise<boolean> {
    try {
      const nextButton = await page.$(paginationSelector);
      if (nextButton) {
        await nextButton.click();
        await page.waitForLoadState('networkidle');
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  private async saveResults(jobId: string, results: any[]) {
    const documents = results.map(result => ({
      jobId,
      data: result,
      url: result.url || '',
      pageTitle: result.title || '',
      scrapedAt: new Date(),
    }));

    await this.resultModel.insertMany(documents);
  }

  private async updateJobStatus(
    jobId: string,
    status: string,
    resultCount = 0,
    errorMessage?: string
  ) {
    const updateData: any = {
      status,
      resultCount,
    };

    if (status === 'running') {
      updateData.startedAt = new Date();
    } else if (status === 'completed' || status === 'failed') {
      updateData.completedAt = new Date();
    }

    if (errorMessage) {
      updateData.errorMessage = errorMessage;
    }

    await this.jobModel.findByIdAndUpdate(jobId, updateData);
  }
}