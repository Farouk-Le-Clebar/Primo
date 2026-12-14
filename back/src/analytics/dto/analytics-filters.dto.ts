import { IsDateString, IsIn, IsOptional, Matches } from 'class-validator';
import { TRACK_KEY } from './track-batch.dto';

export const DEVICE_FILTERS = ['desktop', 'mobile', 'tablet'] as const;
export const VISITOR_FILTERS = ['new', 'returning'] as const;
export const IDENTITY_FILTERS = ['identified', 'anonymous'] as const;

export class AnalyticsRangeDto {
  @IsOptional()
  @IsDateString()
  from?: string;

  @IsOptional()
  @IsDateString()
  to?: string;

  @IsOptional()
  @IsIn(DEVICE_FILTERS)
  device?: (typeof DEVICE_FILTERS)[number];

  @IsOptional()
  @IsIn(VISITOR_FILTERS)
  visitor?: (typeof VISITOR_FILTERS)[number];

  @IsOptional()
  @IsIn(IDENTITY_FILTERS)
  identity?: (typeof IDENTITY_FILTERS)[number];

  @IsOptional()
  @Matches(TRACK_KEY)
  feature?: string;
}

export class AnalyticsFunnelDto extends AnalyticsRangeDto {
  @Matches(/^[a-z0-9_.:*-]{1,64}(,[a-z0-9_.:*-]{1,64}){1,7}$/)
  steps: string;
}
