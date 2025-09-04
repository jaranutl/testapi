import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { readFileSync } from 'fs';
import { join } from 'path';
import { randomBytes, createCipheriv, createDecipheriv, constants, privateEncrypt, publicDecrypt, createPublicKey, createPrivateKey, KeyObject } from 'crypto';

type Packed = { iv: Buffer; ciphertext: Buffer; tag: Buffer };

function packGCM({ iv, ciphertext, tag }: Packed): string {
    // single base64 string: iv|ciphertext|tag
    const b64 = (b: Buffer) => b.toString('base64');
    return `${b64(iv)}.${b64(ciphertext)}.${b64(tag)}`;
}
function unpackGCM(packed: string): Packed {
    const [ivB64, ctB64, tagB64] = packed.split('.');
    if (!ivB64 || !ctB64 || !tagB64) throw new Error('BAD_DATA2_FORMAT');
    return {
        iv: Buffer.from(ivB64, 'base64'),
        ciphertext: Buffer.from(ctB64, 'base64'),
        tag: Buffer.from(tagB64, 'base64'),
    };
}

function normalizePem(s: string) {
    //   const withLFs = s.includes('\\n') ? s.replace(/\\n/g, '\n') : s;
    //   return withLFs.replace(/\r\n/g, '\n').replace(/^\uFEFF/, '').trim();
    return s.replace(/\r\n/g, '\n').replace(/^\uFEFF/, '').trim();
}

@Injectable()
export class CryptoService {
    private publicKeyObj: KeyObject;
    private privateKeyObj: KeyObject;

    constructor(cfg: ConfigService) {
        const pubPath = cfg.get<string>('PUBLIC_KEY_PATH');
        const privPath = cfg.get<string>('PRIVATE_KEY_PATH');
        if (!pubPath || !privPath) throw new Error('PUBLIC_KEY_PATH/PRIVATE_KEY_PATH required');

        const pubPem = normalizePem(readFileSync(join(process.cwd(),pubPath),'utf8'))
        const privPem = normalizePem(readFileSync(join(process.cwd(),privPath),'utf8'))

        try {
            this.publicKeyObj = createPublicKey({ key: pubPem, format: 'pem' });
            this.privateKeyObj = createPrivateKey({ key: privPem, format: 'pem' });
        } catch (e: any) {
            throw new Error(`Failed to parse PEMs: ${e?.message || e}`);
        }

        try {
            const probe = randomBytes(32);
            const enc = privateEncrypt(
                { key: this.privateKeyObj, padding: constants.RSA_PKCS1_PADDING },
                probe
            );
            const dec = publicDecrypt(
                { key: this.publicKeyObj, padding: constants.RSA_PKCS1_PADDING },
                enc
            );
            if (!dec.equals(probe)) throw new Error('Key pair mismatch');
        }
        catch (e: any) {
            throw new Error(`RSA Keypair self-test failed: ${e?.message || e}`);
        }
    }

    encryptHybrid(payload: string): { data1: string; data2: string } {
        try {
            const aesKey = randomBytes(32);
            const iv = randomBytes(12);

            const cipher = createCipheriv('aes-256-gcm', aesKey, iv);
            const ciphertext = Buffer.concat([cipher.update(payload, 'utf8'), cipher.final()]);
            const tag = cipher.getAuthTag();
            const data2 = packGCM({ iv, ciphertext, tag });

            const rsaBlob = privateEncrypt(
                { key: this.privateKeyObj, padding: constants.RSA_PKCS1_PADDING },
                aesKey
            );

            const data1 = rsaBlob.toString('base64');

            return { data1, data2 };

        } catch (e) {
            console.error('encryption error:', e);
            throw new InternalServerErrorException('ENCRYPT_FAILED');
        }
    }

    decryptHybrid(data1: string, data2: string): string {
        try {
            const aesKey = publicDecrypt(
                { key: this.publicKeyObj, padding: constants.RSA_PKCS1_PADDING },
                Buffer.from(data1, 'base64')
            );

            const { iv, ciphertext, tag } = unpackGCM(data2);
            const decipher = createDecipheriv('aes-256-gcm', aesKey, iv);
            decipher.setAuthTag(tag);
            const plain = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
            return plain.toString('utf8');
        } catch {
            throw new InternalServerErrorException('DECRYPT_FAILED')
        }
    }
}
