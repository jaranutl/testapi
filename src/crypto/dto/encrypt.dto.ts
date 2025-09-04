import { ApiProperty } from "@nestjs/swagger";
import { IsString, Length } from "class-validator";

export class GetEncryptDataDto{
    @ApiProperty({maxLength: 2000})
    @IsString()
    @Length(0,2000)
    payload!: string;
}