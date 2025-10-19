import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ScrapingService } from './scraping.service';
import { CreateScrapingJobDto } from './dto/create-scraping-job.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { User } from '../users/schemas/user.schema';

interface RequestWithUser extends Request {
  user: User & { _id: { toString(): string } };
}

@Controller('scraping')
@UseGuards(JwtAuthGuard)
export class ScrapingController {
  constructor(private readonly scrapingService: ScrapingService) {}

  @Post('jobs')
  async createJob(@Body() createJobDto: CreateScrapingJobDto, @Req() req: RequestWithUser) {
    const job = await this.scrapingService.createJob(req.user._id.toString(), createJobDto);
    return {
      message: 'Job created successfully',
      job,
    };
  }

  @Get('jobs')
  async getJobs(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Req() req: RequestWithUser,
  ) {
    return this.scrapingService.getUserJobs(req.user._id.toString(), +page, +limit);
  }

  @Get('jobs/stats')
  async getJobsStats(@Req() req: RequestWithUser) {
    return this.scrapingService.getJobsStats(req.user._id.toString());
  }

  @Get('jobs/:id')
  async getJob(@Param('id') id: string, @Req() req: RequestWithUser) {
    const job = await this.scrapingService.getJobById(id, req.user._id.toString());
    return { job };
  }

  @Get('jobs/:id/results')
  async getJobResults(
    @Param('id') id: string,
    @Query('page') page = 1,
    @Query('limit') limit = 50,
    @Req() req: RequestWithUser,
  ) {
    return this.scrapingService.getJobResults(id, req.user._id.toString(), +page, +limit);
  }

  @Put('jobs/:id')
  async updateJob(
    @Param('id') id: string,
    @Body() updateData: Partial<CreateScrapingJobDto>,
    @Req() req: RequestWithUser,
  ) {
    const convertedData: any = { ...updateData };
    if (updateData.scheduledAt) {
      convertedData.scheduledAt = new Date(updateData.scheduledAt);
    }
    const job = await this.scrapingService.updateJob(id, req.user._id.toString(), convertedData);
    return {
      message: 'Job updated successfully',
      job,
    };
  }

  @Post('jobs/:id/rerun')
  @HttpCode(HttpStatus.OK)
  async rerunJob(@Param('id') id: string, @Req() req: RequestWithUser) {
    const job = await this.scrapingService.rerunJob(id, req.user._id.toString());
    return {
      message: 'Job queued for rerun',
      job,
    };
  }

  @Post('jobs/:id/cancel')
  @HttpCode(HttpStatus.OK)
  async cancelJob(@Param('id') id: string, @Req() req: RequestWithUser) {
    await this.scrapingService.cancelJob(id, req.user._id.toString());
    return {
      message: 'Job cancelled successfully',
    };
  }

  @Delete('jobs/:id')
  @HttpCode(HttpStatus.OK)
  async deleteJob(@Param('id') id: string, @Req() req: RequestWithUser) {
    await this.scrapingService.deleteJob(id, req.user._id.toString());
    return {
      message: 'Job deleted successfully',
    };
  }
}
