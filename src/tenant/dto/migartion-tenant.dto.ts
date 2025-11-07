import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class MigrationTenantDto {
  @ApiProperty()
  tenantId: string;
  @ApiProperty()
  tenantCode: string;
  @ApiProperty()
  tenantName: string;
  @ApiProperty()
  tenantEmail: string;
  @ApiProperty()
  schemaName: string;
  @ApiProperty()
  status: string;
  @ApiProperty()
  queueId: string;
}
