import { IsNotEmpty, IsString, IsArray, IsOptional, IsUrl, IsNumber, Max, Min, IsEnum, IsBoolean, IsDateString } from 'class-validator';
import type { JobSchedule } from '../schemas/scraping-job.schema';

export class CreateScrapingJobDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsUrl()
  @IsNotEmpty()
  url: string;

  @IsArray()
  @IsNotEmpty()
  selectors: Array<{
    name: string;
    selector: string;
    attribute?: string;
    type: 'text' | 'href' | 'src' | 'data';
  }>;

  @IsEnum(['once', 'hourly', 'daily', 'weekly', 'monthly'])
  @IsOptional()
  schedule?: string = 'once';

  @IsOptional()
  @IsDateString()
  scheduledAt?: string;

  @IsOptional()
  @IsNumber()
  @Max(10)
  @Min(0)
  maxRetries?: number = 1;

  @IsOptional()
  @IsBoolean()
  handlePagination?: boolean = false;

  @IsOptional()
  @IsString()
  paginationSelector?: string;

  @IsOptional()
  @IsNumber()
  @Max(1000)
  @Min(1)
  maxPages?: number = 100;

  @IsOptional()
  @IsNumber()
  @Max(60000)
  @Min(1000)
  pageLoadTimeout?: number = 5000;

  @IsOptional()
  @IsNumber()
  @Max(300000)
  @Min(5000)
  jobTimeout?: number = 30000;
}