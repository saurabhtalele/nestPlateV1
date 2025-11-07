import { ApiProperty, PartialType } from '@nestjs/swagger';

export class CreateSubLookupDto {
  @ApiProperty()
  name: string;

  @ApiProperty()
  id: number;

  @ApiProperty()
  isActive: boolean;

  // @ApiProperty()
  // lookupId: number;
}
export class CreateLookupView {
  @ApiProperty({ enum: ['Client', 'Case'] })
  viewOn: 'Client' | 'Case';

  // @ApiProperty()
  // lookupId: number;
}
export class SourceTypeCommissionPermissionDto {
  @ApiProperty()
  isPermitToAutoApplyCommissions: boolean;
}
export class CreateLookupDto {
  @ApiProperty()
  name: string;

  @ApiProperty()
  lookupObj: Record<string, any>;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty({ required: false, type: SourceTypeCommissionPermissionDto })
  isCommissionApplicable: SourceTypeCommissionPermissionDto;

  @ApiProperty({ type: [CreateSubLookupDto] })
  subLookups: CreateSubLookupDto[];
  //lookuptypeid: number     ///

  @ApiProperty({ type: [CreateLookupView] })
  lookupViews: CreateLookupView[];
}
