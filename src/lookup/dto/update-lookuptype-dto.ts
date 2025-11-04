import { ApiProperty } from '@nestjs/swagger';
import { CreateLookupDto } from './create-lookup-dto';
import { UpdateLookupDto } from './update-lookup-dto';

export class UpdateLookupTypeDto {
  @ApiProperty()
  name: string;
  @ApiProperty({ type: [UpdateLookupDto] })
  lookups: UpdateLookupDto[];
}
