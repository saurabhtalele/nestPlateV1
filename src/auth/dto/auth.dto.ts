import { ApiProperty } from '@nestjs/swagger';

export class AuthDto {
  @ApiProperty({ example: 'shiva@shiva.com' })
  email: string;

  @ApiProperty({ example: 'shiva' })
  password: string;
}
