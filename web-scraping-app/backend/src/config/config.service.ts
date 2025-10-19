import { Injectable } from '@nestjs/common';
import { ConfigService as NestConfigService } from '@nestjs/config';

@Injectable()
export class ConfigService {
  constructor(private readonly nestConfigService: NestConfigService) {}

  get port(): number {
    return this.nestConfigService.get<number>('PORT') || 3001;
  }

  get nodeEnv(): string {
    return this.nestConfigService.get<string>('NODE_ENV') || 'development';
  }

  get mongodbUri(): string {
    return this.nestConfigService.get<string>('MONGODB_URI') || 'mongodb://localhost:27017/web_scraper';
  }

  get redisHost(): string {
    return this.nestConfigService.get<string>('REDIS_HOST') || 'localhost';
  }

  get redisPort(): number {
    return this.nestConfigService.get<number>('REDIS_PORT') || 6379;
  }

  get jwtSecret(): string {
    return this.nestConfigService.get<string>('JWT_SECRET') || 'default-secret-key';
  }

  get jwtExpiresIn(): string {
    return this.nestConfigService.get<string>('JWT_EXPIRES_IN') || '7d';
  }

  get playwrightHeadless(): boolean {
    return this.nestConfigService.get<boolean>('PLAYWRIGHT_HEADLESS') !== false;
  }
}
