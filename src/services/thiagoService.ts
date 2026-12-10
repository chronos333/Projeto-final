import { signPayload } from './cryptoSecurityService';

export interface ThiagoRequest {
  empresa_id: string;
  usuario_id: string;
  acao?: 'GERAR_RELATORIO_IA' | 'CONSULTA_FINANCEIRA';
  confirmacao_2fa: boolean;
  pergunta: string;
}

export interface ThiagoResponse {
  status: 'OK' | 'BLOQUEADO' | 'ERRO';
  relatorio_id?: string;
  analise?: string;
  mensagem?: string;
}

const REQUEST_TIMEOUT_MS = 15_000;

export function getThiagoWebhookUrl(): string {
  const envUrl = (import.meta as unknown as { env?: Record<string, string> }).env
    ?.VITE_THIAGO_WEBHOOK_URL;
  if (envUrl && envUrl.trim()) return envUrl.trim();
  const host = typeof window !== 'undefined' && window.location?.hostname ? window.location.hostname : 'localhost';
  return `http://${host}:5678/webhook/thiago-finance`;
}

/** Remove ou mascara dados pessoais/sensíveis (CPF, CNPJ, e-mail, telefone) antes do envio à IA. */
export function sanitizePromptForThiago(texto: string): string {
  return texto
    .replace(/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g, '[CPF_PROTEGIDO]')
    .replace(/\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b/g, '[CNPJ_PROTEGIDO]')
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL_PROTEGIDO]')
    .replace(/\b(?:\+?55\s?)?(?:\(?\d{2}\)?\s?)?\d{4,5}-?\d{4}\b/g, '[TELEFONE_PROTEGIDO]');
}

/** Gera assinatura HMAC-SHA256 opcional quando Web Crypto está disponível. */
async function buildSecurityHeaders(bodyString: string, empresaId: string): Promise<Record<string, string>> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (globalThis.crypto?.subtle) {
    const timestamp = Date.now().toString();
    const signature = await signPayload(`${timestamp}.${bodyString}`, empresaId);
    headers['X-Thiago-Timestamp'] = timestamp;
    headers['X-Thiago-Signature'] = signature;
  }
  return headers;
}

export async function consultarThiago(payload: ThiagoRequest): Promise<ThiagoResponse> {
  if (!payload.confirmacao_2fa) {
    return {
      status: 'BLOQUEADO',
      mensagem: 'Confirmação 2FA obrigatória antes de enviar dados ao Thiago.',
    };
  }

  const url = getThiagoWebhookUrl();
  const safeBody = JSON.stringify({
    empresa_id: payload.empresa_id,
    usuario_id: payload.usuario_id,
    acao: payload.acao || 'GERAR_RELATORIO_IA',
    confirmacao_2fa: true,
    pergunta: sanitizePromptForThiago(payload.pergunta),
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const headers = await buildSecurityHeaders(safeBody, payload.empresa_id);
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: safeBody,
      signal: controller.signal,
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      return {
        status: response.status === 403 ? 'BLOQUEADO' : 'ERRO',
        mensagem: data?.mensagem || `Erro HTTP ${response.status} ao comunicar com o Thiago (n8n).`,
      };
    }

    return {
      status: data?.status || 'OK',
      relatorio_id: data?.relatorio_id,
      analise: data?.analise || data?.output || '',
      mensagem: data?.mensagem,
    };
  } catch (err) {
    return {
      status: 'ERRO',
      mensagem:
        err instanceof Error
          ? `Não foi possível conectar ao Thiago em ${url}: ${err.message}`
          : `Não foi possível conectar ao Thiago em ${url}.`,
    };
  } finally {
    clearTimeout(timer);
  }
}
