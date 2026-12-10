# Testes Automatizados - Finance

Este documento descreve a suíte de testes automatizados do projeto **Finance**, executada com **Vitest**.

## Como executar

```bash
npm test
```

## Resumo da última execução

- **Arquivos de teste:** 5 (`passed`)
- **Total de testes:** 34 (`passed`)
- **Comando:** `npm test` (`vitest run`)

---

## Suítes de teste

### 1. `src/__tests__/authStorage.test.ts` (13 testes)
Valida autenticação, isolamento entre empresas e regras de permissão:
- Criação da conta inicial como `ADMIN` e CRUD completo de funcionários restrito a `ADMIN`.
- Bloqueio de listagem, criação, edição e exclusão de contas por não administradores e entre empresas distintas.
- Hash de senhas com PBKDF2, migração de senhas antigas e controle de sessão.

### 2. `src/__tests__/businessLogic.test.ts` (12 testes)
Valida regras de negócio financeiras e cálculos do sistema:
- Motor de equivalências tangíveis (`equivalenceEngine.ts`).
- Cálculos de indicadores fiscais (MEI e Simples Nacional).
- Métricas financeiras e geração de relatórios comparativos.

### 3. `src/__tests__/supervisorApprovalService.test.ts` (4 testes)
Valida o fluxo de liberações do supervisor (`supervisorApprovalService.ts`):
- Criação de pedido de liberação com status inicial `PENDENTE` e normalização (`trim`) de título e justificativa.
- Isolamento multi-tenant dos pedidos por `empresaId`.
- Aprovação e negação de pedidos pelo supervisor com registro de `avaliadoPorId`, `avaliadoPorNome`, `avaliadoEm` e `observacaoSupervisor`.
- Retorno `null` ao tentar decidir um `pedidoId` inexistente.

### 4. `src/__tests__/cryptoSecurityService.test.ts` (4 testes)
Valida o módulo de segurança de ponta (`cryptoSecurityService.ts`):
- Criptografia e descriptografia autenticada com **AES-GCM 256 bits** e derivação **PBKDF2-SHA256**.
- Rejeição automática ao usar segredo incorreto ou payload adulterado.
- Geração e verificação de assinatura **HMAC-SHA256** contra adulteração.
- Mascaramento LGPD de e-mail e CNPJ.

### 5. `src/__tests__/serverHealth.test.ts` (1 teste)
Valida a conectividade real do servidor backend (`server/db.mjs`) com o banco **PostgreSQL** (`finance`).
