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

const DEFAULT_WEBHOOK_URL = 'http://localhost:5678/webhook/thiago-finance';

export function getThiagoWebhookUrl(): string {
  const envUrl = (import.meta as unknown as { env?: Record<string, string> }).env
    ?.VITE_THIAGO_WEBHOOK_URL;
  return envUrl && envUrl.trim() ? envUrl.trim() : DEFAULT_WEBHOOK_URL;
}

export async function consultarThiago(payload: ThiagoRequest): Promise<ThiagoResponse> {
  const url = getThiagoWebhookUrl();

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        empresa_id: payload.empresa_id,
        usuario_id: payload.usuario_id,
        acao: payload.acao || 'GERAR_RELATORIO_IA',
        confirmacao_2fa: payload.confirmacao_2fa,
        pergunta: payload.pergunta,
      }),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        status: response.status === 403 ? 'BLOQUEADO' : 'ERRO',
        mensagem:
          data?.mensagem ||
          `Erro HTTP ${response.status} ao comunicar com o Thiago (n8n).`,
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
  }
}
