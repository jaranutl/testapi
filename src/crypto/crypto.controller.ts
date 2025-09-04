import { Controller, Body, HttpCode, Post } from '@nestjs/common';
import {ApiTags, ApiOperation, ApiOkResponse} from '@nestjs/swagger';
import { CryptoService } from './crypto.service';
import { GetEncryptDataDto } from './dto/encrypt.dto';
import { GetDecryptDataDto } from './dto/decrypt.dto';
import type { EncryptResponse, DecryptResponse } from './types';

@ApiTags('crypto')
@Controller()
export class CryptoController {
    constructor(private readonly crypto: CryptoService){}

    @Post('get-encrypt-data')
    @HttpCode(200)
    @ApiOperation({summary: 'Validate, create AES-encrypt payload as data2, RSA-private-encrypt AES key as data1 '})
    @ApiOkResponse({description:'Returns {successful, error_code, data:{data1,data2}}'})
    getEncryptData(@Body() dto: GetEncryptDataDto): EncryptResponse{
        const {data1, data2} = this.crypto.encryptHybrid(dto.payload);
        return {
            successful: true,
            error_code: '',
            data: {data1, data2},
        };
    } 

    @Post('get-decrypt-data')
    @HttpCode(200)
    @ApiOperation({summary: 'Validate, RSA-public-decrypt data1 to AES key, AES decrypt data2 to payload'})
    @ApiOkResponse({description:'Returns {successful, error_code, data:{payload}}'})
    getDecryptData(@Body() dto: GetDecryptDataDto): DecryptResponse{
        const payload = this.crypto.decryptHybrid(dto.data1, dto.data2);
        return {
            successful: true,
            error_code: '',
            data: {payload},
        };
    } 
}
