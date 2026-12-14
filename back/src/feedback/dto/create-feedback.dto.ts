import { IsString, IsNotEmpty, MinLength, IsOptional, IsUUID } from 'class-validator';

export class CreateFeedbackDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  description: string;

  @IsOptional()
  @IsUUID()
  analyticsSessionId?: string;
}