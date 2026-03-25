import crypto from 'crypto';
import { config } from '@/config';

const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32; // 256位
const IV_LENGTH = 16;
const SALT = 'chaofeng-encryption-salt';

function toHex(bytes: ArrayLike<number>): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * 从环境密钥派生加密密钥
 */
function deriveKey(secret: string): crypto.KeyObject {
  return crypto.createSecretKey(new Uint8Array(crypto.scryptSync(secret, SALT, KEY_LENGTH)));
}

/**
 * 加密文本
 */
export function encrypt(text: string): string {
  const key = deriveKey(config.ENCRYPTION_SECRET);
  const iv = new Uint8Array(crypto.randomBytes(IV_LENGTH));
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag();

  // 将IV、密文和认证标签组合存储
  return JSON.stringify({
    iv: toHex(iv),
    encrypted,
    authTag: toHex(authTag),
  });
}

/**
 * 解密文本
 */
export function decrypt(encryptedData: string): string {
  const key = deriveKey(config.ENCRYPTION_SECRET);
  const data = JSON.parse(encryptedData);

  const iv = new Uint8Array(Buffer.from(data.iv, 'hex'));
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(new Uint8Array(Buffer.from(data.authTag, 'hex')));

  let decrypted = decipher.update(data.encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}

/**
 * 检查文本是否需要重新加密（旧格式）
 */
export function needsReEncryption(text: string): boolean {
  try {
    JSON.parse(text);
    return false;
  } catch {
    return true;
  }
}

/**
 * 安全比较两个字符串（防止时序攻击）
 */
export function safeCompare(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }

  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return result === 0;
}
