import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import { UserModule } from '../user/user.module';
import { AnalyticsSession } from '../database/analytics-session.entity';
import { AnalyticsStep } from '../database/analytics-step.entity';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsIngestService } from './analytics-ingest.service';
import { AnalyticsQueryService } from './analytics-query.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([AnalyticsSession, AnalyticsStep]),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 30 }]),
    JwtModule,
    UserModule,
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsIngestService, AnalyticsQueryService],
})
export class AnalyticsModule {}
