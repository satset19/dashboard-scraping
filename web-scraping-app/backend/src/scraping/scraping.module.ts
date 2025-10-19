import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BullModule } from '@nestjs/bull';
import { ScrapingService } from './scraping.service';
import { ScrapingWorkerService } from './scraping-worker.service';
import { ScrapingProcessor } from './scraping.processor';
import { ScrapingController } from './scraping.controller';
import { ScrapingJob, ScrapingJobSchema } from './schemas/scraping-job.schema';
import { ScrapingResult, ScrapingResultSchema } from './schemas/scraping-result.schema';
import { UsersModule } from '../users/users.module';
import { ConfigModule } from '../config/config.module';
import { ConfigService } from '../config/config.service';

@Module({
  imports: [
    UsersModule,
    ConfigModule,
    BullModule.registerQueue({
      name: 'scraping',
    }),
    MongooseModule.forFeature([
      { name: 'ScrapingJob', schema: ScrapingJobSchema },
      { name: 'ScrapingResult', schema: ScrapingResultSchema },
    ]),
  ],
  providers: [ScrapingService, ScrapingWorkerService, ScrapingProcessor, ConfigService],
  controllers: [ScrapingController],
  exports: [ScrapingService],
})
export class ScrapingModule {}
