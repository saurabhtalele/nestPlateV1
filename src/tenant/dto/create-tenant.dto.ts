import { ApiProperty } from '@nestjs/swagger';

export class CreateTenantDto {
  @ApiProperty()
  companyName: string;

  @ApiProperty({
    example: {
      street: '123 Main St',
      city: 'New York',
      state: 'NY',
      postalCode: '10001',
      country: 'USA',
    },
  })
  companyAddress: Record<string, any>;

  @ApiProperty({ example: '12345678901' })
  companyPhoneNumber: string;
}
