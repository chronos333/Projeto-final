// Serviço de segurança de ponta com Web Crypto API (AES-GCM 256 + PBKDF2 + HMAC-SHA256)

const PBKDF2_ITERATIONS = 100_000;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

/** Converte ArrayBuffer ou Uint8Array para Base64. */
function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/** Converte string Base64 para Uint8Array. */
function fromBase64(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/** Deriva uma chave AES-GCM 256 bits a partir de um segredo e salt usando PBKDF2-SHA256. */
async function deriveAesKey(secret: string, salt: Uint8Array): Promise<CryptoKey> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/** Criptografa dados sensíveis com AES-GCM 256 bits (confidencialidade + integridade). */
export async function encryptSensitiveData(plainText: string, secret: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(secret, salt);

  const cipherBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoder.encode(plainText)
  );

  return `${toBase64(salt)}.${toBase64(iv)}.${toBase64(new Uint8Array(cipherBuffer))}`;
}

/** Descriptografa dados protegidos por AES-GCM 256 bits; lança erro se adulterado. */
export async function decryptSensitiveData(payload: string, secret: string): Promise<string> {
  const parts = payload.split('.');
  if (parts.length !== 3) {
    throw new Error('Formato de payload criptografado inválido.');
  }

  const [saltB64, ivB64, cipherB64] = parts;
  const key = await deriveAesKey(secret, fromBase64(saltB64));
  const iv = fromBase64(ivB64);

  const plainBuffer = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    fromBase64(cipherB64) as BufferSource
  );

  return decoder.decode(plainBuffer);
}

/** Gera assinatura HMAC-SHA256 para garantir integridade de registros críticos. */
export async function signPayload(payload: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return toBase64(new Uint8Array(signature));
}

/** Verifica se a assinatura HMAC-SHA256 de um payload é autêntica. */
export async function verifyPayloadSignature(
  payload: string,
  signatureB64: string,
  secret: string
): Promise<boolean> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify']
  );

  return crypto.subtle.verify(
    'HMAC',
    key,
    fromBase64(signatureB64) as BufferSource,
    encoder.encode(payload)
  );
}

/** Mascara dados sensíveis (e-mail ou CNPJ) conforme boas práticas da LGPD. */
export function maskSensitiveValue(value: string, type: 'EMAIL' | 'CNPJ'): string {
  if (type === 'EMAIL') {
    const [user, domain] = value.split('@');
    if (!user || !domain) return '***';
    const prefix = user.slice(0, 2);
    return `${prefix}***@${domain}`;
  }

  const digits = value.replace(/\D/g, '');
  if (digits.length < 4) return '***.***.***/****-**';
  return `**.***.***/****-${digits.slice(-2)}`;
}
