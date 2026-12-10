import { describe, it, expect } from 'vitest';
import {
  encryptSensitiveData,
  decryptSensitiveData,
  signPayload,
  verifyPayloadSignature,
  maskSensitiveValue,
} from '../services/cryptoSecurityService';

describe('cryptoSecurityService (AES-GCM 256 + HMAC-SHA256 + LGPD)', () => {
  const secret = 'chave-mestra-super-segura-2026';

  it('criptografa e descriptografa dados sensíveis com AES-GCM 256', async () => {
    const original = JSON.stringify({ cnpj: '12.345.678/0001-90', saldo: 54000 });
    const encrypted = await encryptSensitiveData(original, secret);

    expect(encrypted).not.toContain('12.345.678/0001-90');
    expect(encrypted.split('.')).toHaveLength(3);

    const decrypted = await decryptSensitiveData(encrypted, secret);
    expect(decrypted).toBe(original);
  });

  it('rejeita descriptografia com segredo incorreto ou payload adulterado', async () => {
    const encrypted = await encryptSensitiveData('dado-confidencial', secret);

    await expect(decryptSensitiveData(encrypted, 'segredo-errado')).rejects.toThrow();

    const tampered = encrypted.slice(0, -2) + 'AA';
    await expect(decryptSensitiveData(tampered, secret)).rejects.toThrow();
  });

  it('gera e valida assinatura HMAC-SHA256 contra adulteração', async () => {
    const payload = 'APROVACAO:ped-123:15000';
    const signature = await signPayload(payload, secret);

    expect(await verifyPayloadSignature(payload, signature, secret)).toBe(true);
    expect(await verifyPayloadSignature('APROVACAO:ped-123:99999', signature, secret)).toBe(false);
  });

  it('mascara e-mail e CNPJ conforme LGPD', () => {
    expect(maskSensitiveValue('filipe@gmail.com', 'EMAIL')).toBe('fi***@gmail.com');
    expect(maskSensitiveValue('12.345.678/0001-90', 'CNPJ')).toBe('**.***.***/****-90');
  });
});
