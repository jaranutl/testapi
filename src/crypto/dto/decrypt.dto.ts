import { ApiProperty } from "@nestjs/swagger";
import { IsString, MinLength } from "class-validator";

export class GetDecryptDataDto {
    @ApiProperty() @IsString() @MinLength(1) data1!: string;
    @ApiProperty() @IsString() @MinLength(1) data2!: string;
}