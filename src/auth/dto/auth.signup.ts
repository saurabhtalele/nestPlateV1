import { ApiProperty } from '@nestjs/swagger';

export class AuthSignupDto {
  @ApiProperty({ example: 'shiva@shiva.com', required: true })
  email: string;

  @ApiProperty({ example: 'shiva@shiva.com', required: true })
  password: string;

  @ApiProperty({ example: 'shiva', required: true })
  firstName: string;

  @ApiProperty({ example: 'raman', required: true })
  lastName: string;
}
