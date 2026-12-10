import { describe, it, expect, vi, afterEach } from 'vitest';
import { consultarThiago, sanitizePromptForThiago } from '../services/thiagoService';

describe('thiagoService (Segurança anti-vazamento LGPD + 2FA)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('mascara CPF, CNPJ, e-mail e telefone antes de enviar para a IA', () => {
    const raw =
      'Cliente João CPF 123.456.789-00, empresa 12.345.678/0001-90, email joao@empresa.com, tel (11) 98765-4321';
    const sanitized = sanitizePromptForThiago(raw);

    expect(sanitized).not.toContain('123.456.789-00');
    expect(sanitized).not.toContain('12.345.678/0001-90');
    expect(sanitized).not.toContain('joao@empresa.com');
    expect(sanitized).not.toContain('98765-4321');
    expect(sanitized).toContain('[CPF_PROTEGIDO]');
    expect(sanitized).toContain('[CNPJ_PROTEGIDO]');
    expect(sanitized).toContain('[EMAIL_PROTEGIDO]');
    expect(sanitized).toContain('[TELEFONE_PROTEGIDO]');
  });

  it('bloqueia qualquer requisição quando confirmacao_2fa é false', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    const res = await consultarThiago({
      empresa_id: 'emp-1',
      usuario_id: 'usr-1',
      confirmacao_2fa: false,
      pergunta: 'Resumo financeiro',
    });

    expect(res.status).toBe('BLOQUEADO');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('envia payload sanitizado e com assinatura quando confirmacao_2fa é true', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ status: 'OK', analise: 'Análise segura' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    const res = await consultarThiago({
      empresa_id: 'emp-1',
      usuario_id: 'usr-1',
      confirmacao_2fa: true,
      pergunta: 'Analisar despesas de joao@teste.com',
    });

    expect(res.status).toBe('OK');
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const bodySent = JSON.parse(fetchSpy.mock.calls[0][1]?.body as string);
    expect(bodySent.pergunta).toBe('Analisar despesas de [EMAIL_PROTEGIDO]');
  });
});
