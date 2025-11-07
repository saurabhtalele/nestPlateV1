import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty } from 'class-validator';

export class AuthIpadEmailDto {
  @ApiProperty({ example: 'shiva@shiva.com', required: true })
  email: string;
}

export class AuthIpadTokenDto {
  @ApiProperty({ example: 'yhnjafj' })
  token: string;
}
