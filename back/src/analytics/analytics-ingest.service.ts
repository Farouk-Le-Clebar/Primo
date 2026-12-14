import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Request } from 'express';
import { UAParser } from 'ua-parser-js';
import * as geoip from 'geoip-lite';
import { AnalyticsSession } from '../database/analytics-session.entity';
import { AnalyticsStep } from '../database/analytics-step.entity';
import { User } from '../database/user.entity';
import { TrackBatchDto, TrackStepDto } from './dto/track-batch.dto';
import { extractClientIp } from './client-ip';

@Injectable()
export class AnalyticsIngestService {
  constructor(
    @InjectRepository(AnalyticsSession)
    private readonly sessionRepo: Repository<AnalyticsSession>,
    @InjectRepository(AnalyticsStep)
    private readonly stepRepo: Repository<AnalyticsStep>,
  ) {}

  async ingest(
    dto: TrackBatchDto,
    user: User | null,
    req: Request,
  ): Promise<{ received: number }> {
    const identified = dto.consent && user !== null;
    await this.upsertSession(
      dto.sessionId,
      identified ? user.id : null,
      dto.returning ?? false,
      req,
    );
    const steps = dto.steps.map((step) => this.toStep(dto.sessionId, step));
    await this.stepRepo.upsert(steps, ['id']);
    return { received: steps.length };
  }

  private async upsertSession(
    sessionId: string,
    userId: string | null,
    isReturning: boolean,
    req: Request,
  ): Promise<void> {
    const existing = await this.sessionRepo.findOne({
      where: { id: sessionId },
    });
    if (existing) {
      await this.sessionRepo.update(sessionId, {
        lastSeenAt: new Date(),
        userId,
        anonymous: userId === null,
      });
      return;
    }
    await this.sessionRepo.save(
      this.sessionRepo.create({
        id: sessionId,
        userId,
        anonymous: userId === null,
        isReturning,
        lastSeenAt: new Date(),
        ...this.describeClient(req),
      }),
    );
  }

  private describeClient(
    req: Request,
  ): Pick<
    AnalyticsSession,
    'ipAddress' | 'browser' | 'os' | 'deviceType' | 'country'
  > {
    const client = new UAParser(req.headers['user-agent'] ?? '').getResult();
    const ip = extractClientIp(req);
    return {
      ipAddress: ip || null,
      browser: client.browser.name ?? null,
      os: client.os.name ?? null,
      deviceType: client.device.type ?? 'desktop',
      country: geoip.lookup(ip)?.country ?? null,
    };
  }

  private toStep(
    sessionId: string,
    step: TrackStepDto,
  ): Partial<AnalyticsStep> {
    return {
      id: step.id,
      sessionId,
      seq: step.seq,
      node: step.node,
      offered: step.offered,
      choice: step.choice ?? null,
      context: step.context ?? {},
      frictions: (step.frictions ?? []).map((friction) => ({
        kind: friction.kind,
        detail: friction.detail ?? null,
        at: friction.at,
      })),
      enteredAt: new Date(step.enteredAt),
      decidedAt: step.decidedAt ? new Date(step.decidedAt) : null,
    };
  }
}
