import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../guard/jwt-auth.guard';
import { AdminGuard } from '../guard/admin.guard';
import { OptionalJwtGuard } from '../guard/optional-jwt.guard';
import { ForwardedThrottlerGuard } from '../guard/forwarded-throttler.guard';
import { User } from '../database/user.entity';
import { AnalyticsSession } from '../database/analytics-session.entity';
import { AnalyticsIngestService } from './analytics-ingest.service';
import { AnalyticsQueryService } from './analytics-query.service';
import { TrackBatchDto } from './dto/track-batch.dto';
import {
  AnalyticsFunnelDto,
  AnalyticsRangeDto,
} from './dto/analytics-filters.dto';
import {
  AnalyticsFunnel,
  AnalyticsGraph,
  AnalyticsNodeDetail,
  AnalyticsOverview,
} from './analytics.types';

type OptionalUserRequest = Request & { user: User | null };

@Controller('analytics')
export class AnalyticsController {
  constructor(
    private readonly ingestService: AnalyticsIngestService,
    private readonly queryService: AnalyticsQueryService,
  ) {}

  @Post('batch')
  @UseGuards(ForwardedThrottlerGuard, OptionalJwtGuard)
  async track(
    @Body() dto: TrackBatchDto,
    @Req() req: OptionalUserRequest,
  ): Promise<{ received: number }> {
    return this.ingestService.ingest(dto, req.user, req);
  }

  @Get('overview')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async getOverview(
    @Query() query: AnalyticsRangeDto,
  ): Promise<AnalyticsOverview> {
    return this.queryService.getOverview(query);
  }

  @Get('graph')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async getGraph(@Query() query: AnalyticsRangeDto): Promise<AnalyticsGraph> {
    return this.queryService.getGraph(query);
  }

  @Get('nodes/:node')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async getNodeDetail(
    @Param('node') node: string,
    @Query() query: AnalyticsRangeDto,
  ): Promise<AnalyticsNodeDetail> {
    return this.queryService.getNodeDetail(node, query);
  }

  @Get('funnel')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async getFunnel(
    @Query() query: AnalyticsFunnelDto,
  ): Promise<AnalyticsFunnel> {
    return this.queryService.getFunnel(query);
  }

  @Get('users/:userId/sessions')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async getUserSessions(
    @Param('userId', ParseUUIDPipe) userId: string,
  ): Promise<AnalyticsSession[]> {
    return this.queryService.getUserSessions(userId);
  }

  @Get('sessions/:id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async getSession(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<AnalyticsSession> {
    const session = await this.queryService.getSession(id);
    if (!session) throw new NotFoundException('Session introuvable');
    return session;
  }
}
