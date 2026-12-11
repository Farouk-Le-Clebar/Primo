import { Type } from 'class-transformer';
import {
  IsUUID,
  IsBoolean,
  IsString,
  Matches,
  IsInt,
  Min,
  IsArray,
  ArrayMaxSize,
  IsOptional,
  IsObject,
  IsDateString,
  ValidateNested,
  ArrayMinSize,
  MaxLength,
} from 'class-validator';
import type { AnalyticsContext } from '../../database/analytics-step.entity';

export const TRACK_KEY = /^[a-z0-9_.:-]{1,64}$/;

export class TrackFrictionDto {
  @Matches(TRACK_KEY)
  kind: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  detail?: string | null;

  @IsDateString()
  at: string;
}

export class TrackStepDto {
  @IsUUID()
  id: string;

  @IsInt()
  @Min(0)
  seq: number;

  @Matches(TRACK_KEY)
  node: string;

  @IsArray()
  @ArrayMaxSize(60)
  @Matches(TRACK_KEY, { each: true })
  offered: string[];

  @IsOptional()
  @Matches(TRACK_KEY)
  choice?: string | null;

  @IsOptional()
  @IsObject()
  context?: AnalyticsContext;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => TrackFrictionDto)
  frictions?: TrackFrictionDto[];

  @IsDateString()
  enteredAt: string;

  @IsOptional()
  @IsDateString()
  decidedAt?: string | null;
}

export class TrackBatchDto {
  @IsUUID()
  sessionId: string;

  @IsBoolean()
  consent: boolean;

  @IsOptional()
  @IsBoolean()
  returning?: boolean;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => TrackStepDto)
  steps: TrackStepDto[];
}
