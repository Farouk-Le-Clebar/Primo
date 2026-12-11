import {
  Entity,
  Column,
  PrimaryColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { AnalyticsStep } from './analytics-step.entity';

@Entity('analytics_sessions')
export class AnalyticsSession {
  @PrimaryColumn('uuid')
  id: string;

  @Index()
  @Column({ type: 'uuid', nullable: true })
  userId: string | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'userId' })
  user: User | null;

  @Column({ type: 'boolean', default: true })
  anonymous: boolean;

  @Column({ type: 'boolean', default: false })
  isReturning: boolean;

  @Column({ type: 'varchar', nullable: true })
  ipAddress: string | null;

  @Column({ type: 'varchar', nullable: true })
  browser: string | null;

  @Column({ type: 'varchar', nullable: true })
  os: string | null;

  @Column({ type: 'varchar', default: 'desktop' })
  deviceType: string;

  @Column({ type: 'varchar', nullable: true })
  country: string | null;

  @Index()
  @CreateDateColumn({ type: 'timestamptz' })
  startedAt: Date;

  @Column({ type: 'timestamptz' })
  lastSeenAt: Date;

  @OneToMany(() => AnalyticsStep, (step) => step.session)
  steps: AnalyticsStep[];
}
