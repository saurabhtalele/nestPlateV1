import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';
import { CreateLookupView } from './create-lookup-dto';

export class UpdateSubLookupDto {
  @ApiProperty()
  name: string;

  @ApiProperty()
  id: number;

  @ApiProperty()
  isActive: boolean;

  // @ApiProperty()
  // lookupId: number;
}

export class UpdateLookupDto {
  @ApiProperty()
  name: string;

  @ApiProperty()
  id: number;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty({ type: [UpdateSubLookupDto] })
  subLookups: UpdateSubLookupDto[];

  // @ApiProperty({ type: [CreateLookupView] })
  // lookupViews: CreateLookupView[];
}
