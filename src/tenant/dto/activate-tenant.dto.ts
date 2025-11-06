import { ApiProperty } from '@nestjs/swagger';

export class ActivateTenantDto {
  @ApiProperty()
  tenantId: number;
  @ApiProperty()
  isActive: boolean;
}
