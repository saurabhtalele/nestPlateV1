import { ApiProperty } from '@nestjs/swagger';

export class SigninVerifyOtpDto {
  @ApiProperty()
  otp: string;

  @ApiProperty()
  email: string;

  @ApiProperty({ example: 'shiva', required: true })
  firstName: string;

  @ApiProperty({ example: 'raman', required: true })
  lastName: string;
}
