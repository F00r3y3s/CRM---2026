import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { encrypt, decrypt } from '../../src/lib/encryption.js';
import { randomBytes } from 'crypto';

describe('Encryption Utilities', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    // Generate a valid 32 byte hex key for testing
    process.env.ENCRYPTION_KEY = randomBytes(32).toString('hex');
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('should encrypt and decrypt correctly', () => {
    const plainText = 'test_access_token_or_secret_123!';
    const encrypted = encrypt(plainText);
    
    expect(encrypted).not.toEqual(plainText);
    // Should be in format iv:encrypted:authTag
    expect(encrypted.split(':').length).toBe(3);
    
    const decrypted = decrypt(encrypted);
    expect(decrypted).toEqual(plainText);
  });

  it('should throw an error with invalid or missing key during encrypt', () => {
    delete process.env.ENCRYPTION_KEY;
    expect(() => encrypt('test')).toThrow('ENCRYPTION_KEY is not defined');

    process.env.ENCRYPTION_KEY = 'invalid_length';
    expect(() => encrypt('test')).toThrow('ENCRYPTION_KEY must be exactly 32 bytes (64 hex characters)');
  });

  it('should throw an error with invalid or missing key during decrypt', () => {
    const validKey = randomBytes(32).toString('hex');
    process.env.ENCRYPTION_KEY = validKey;
    const encrypted = encrypt('test');

    delete process.env.ENCRYPTION_KEY;
    expect(() => decrypt(encrypted)).toThrow('ENCRYPTION_KEY is not defined');

    process.env.ENCRYPTION_KEY = 'invalid_length';
    expect(() => decrypt(encrypted)).toThrow('ENCRYPTION_KEY must be exactly 32 bytes (64 hex characters)');
  });

  it('should fail to decrypt if data is tampered with', () => {
    const plainText = 'secret data';
    let encrypted = encrypt(plainText);
    
    // Tamper with encrypted part
    const parts = encrypted.split(':');
    parts[1] = '00' + parts[1].substring(2); 
    encrypted = parts.join(':');

    expect(() => decrypt(encrypted)).toThrow(); // Decipher will fail GCM auth tag check
  });
});
