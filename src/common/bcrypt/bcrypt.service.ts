import * as bcrypt from 'bcrypt';
import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class BcryptService {
  private readonly algorithm: string;
  private readonly key: Uint8Array;

  constructor(private config: ConfigService) {
    this.algorithm = this.config.get<string>('BCRYPT_ENCRYPTION_ALGORITHM')!;
    const keyString = this.config.get<string>('BCRYPT_SECRET_KEY')!;
    // ✅ Cast to Uint8Array to satisfy CipherKey & BinaryLike
    this.key = Uint8Array.from(Buffer.from(keyString, 'hex'));
  }

  async plainToHash(plainPass: string): Promise<string> {
    return bcrypt.hash(plainPass, 12);
  }

  async compareHash(pass: string, hashPass: string): Promise<boolean> {
    return bcrypt.compare(pass, hashPass);
  }

  async encrypt(text: string): Promise<string> {
    try {
      const iv = crypto.randomBytes(16); // ✅ New IV every time
      const cipher = crypto.createCipheriv(
        this.algorithm,
        this.key,
        iv as unknown as crypto.BinaryLike, // 👈 Safe cast
      );

      let encrypted = cipher.update(text, 'utf8', 'hex');
      encrypted += cipher.final('hex');
      return `${encrypted}:${iv.toString('hex')}`;
    } catch (error) {
      console.error('Encryption failed:', error);
      throw new Error('Encryption failed');
    }
  }

  decrypt(encryptedText: string): string {
    try {
      const [encrypted, ivHex] = encryptedText.split(':');
      if (!encrypted || !ivHex) {
        throw new Error('Invalid encrypted data format');
      }

      const iv = Buffer.from(ivHex, 'hex');
      const decipher = crypto.createDecipheriv(
        this.algorithm,
        this.key,
        iv as unknown as crypto.BinaryLike, // 👈 Safe cast
      );

      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      return decrypted;
    } catch (error) {
      console.error('Decryption failed:', error);
      throw new Error('Decryption failed');
    }
  }
}
