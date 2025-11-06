import { ApiProperty } from '@nestjs/swagger';

export class CreateSubLookupDto {
  @ApiProperty()
  name: string;
}
