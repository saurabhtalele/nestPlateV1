import { ApiProperty } from "@nestjs/swagger";

export class AuthResetPasswordDto {

    @ApiProperty()
    password: string

    @ApiProperty()
    email: string;


}