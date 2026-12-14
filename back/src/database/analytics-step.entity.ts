import {
  Entity,
  Column,
  PrimaryColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { AnalyticsSession } from './analytics-session.entity';

export type AnalyticsContext = Record<string, string | number | boolean | null>;

export type AnalyticsFriction = {
  kind: string;
  detail: string | null;
  at: string;
};

@Entity('analytics_steps')
@Index(['sessionId', 'seq'])
export class AnalyticsStep {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  sessionId: string;

  @ManyToOne(() => AnalyticsSession, (session) => session.steps, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'sessionId' })
  session: AnalyticsSession;

  @Column({ type: 'int' })
  seq: number;

  @Index()
  @Column({ type: 'varchar', length: 64 })
  node: string;

  @Column({ type: 'text', array: true, default: '{}' })
  offered: string[];

  @Column({ type: 'varchar', length: 64, nullable: true })
  choice: string | null;

  @Column({ type: 'jsonb', default: {} })
  context: AnalyticsContext;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  frictions: AnalyticsFriction[];

  @Index()
  @Column({ type: 'timestamptz' })
  enteredAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  decidedAt: Date | null;
}
