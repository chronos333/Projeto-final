<<<<<<< HEAD
# Testes Automatizados - Finance

Este documento descreve a suíte de testes automatizados do projeto **Finance**, executada com **Vitest**.

## Como executar

```bash
npm test
```

## Resumo da última execução

- **Arquivos de teste:** 6 (`passed`)
- **Total de testes:** 37 (`passed`)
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
Valida a inicialização automática de schema/conta demo (`ensureDatabaseSetup`) e a conectividade real do servidor backend (`server/db.mjs`) com o banco **PostgreSQL** (`finance`).

### 6. `src/__tests__/thiagoService.test.ts` (3 testes)
Valida a segurança anti-vazamento da IA do Thiago (`thiagoService.ts`):
- Mascaramento automático de CPF, CNPJ, e-mail e telefone antes do envio à IA.
- Bloqueio imediato de requisições quando `confirmacao_2fa` é `false`.
- Envio seguro de payload sanitizado quando `confirmacao_2fa` é `true`.
=======
# Bateria profissional de testes - Finance

**Data da execução:** 03/12/2026  
**Versão avaliada:** v0.1.0  
**Ambiente:** Windows, Node.js/npm, navegador local não utilizado para automação visual completa  
**Comandos executados:**
- `npm test`
- `npm run build`
- `npm run preview -- --host 127.0.0.1`
- `Invoke-WebRequest -Uri http://127.0.0.1:4173/`

**Resumo da execução:**
- 2 arquivos de testes passaram.
- 25 testes unitários passaram.
- Compilação TypeScript/Vite concluída com sucesso.
- Preview de produção respondeu HTTP 200.
- Os itens marcados como "verificação parcial" dependem de validação manual em navegador, dispositivos reais ou infraestrutura Supabase implantada.

| teste | resultado esperado | resultado | correção sugerida |
|---|---|---|---|
| RF01 - Cadastro e login com e-mail e senha | Permitir criar conta e autenticar somente com credenciais válidas | **Aprovado automatizado.** Login demonstração válido, senha incorreta rejeitada, senha forte exigida e cadastro por e-mail testados. Senhas são armazenadas como hash PBKDF2. | Nenhuma. |
| RF02 - Cadastro da empresa e administrador inicial | Criar empresa junto da conta e marcar o primeiro usuário como ADMIN | **Aprovado automatizado.** O teste confirmou `PapelUsuario = ADMIN` no cadastro inicial. | Nenhuma. |
| RF03 - Cadastro, edição e desativação de contas financeiras | Permitir cadastrar contas caixa/banco/cartão, editar dados e desativar | **Aprovado parcialmente.** Cadastro e ativação/desativação existem na interface; não foi encontrado fluxo ou modal de edição de uma conta existente. | Implementar edição de nome, tipo, instituição e saldo inicial das contas. |
| RF04 - Cadastro, edição e desativação de categorias | Permitir cadastrar categorias receita/despesa, editar dados e desativar | **Aprovado parcialmente.** Cadastro e ativação/desativação existem; não foi encontrado fluxo de edição de categoria. | Implementar edição de nome, tipo, cor e ícone das categorias. |
| RF05 - Registro de receita/despesa | Registrar valor, data, categoria, conta e descrição | **Aprovado por implementação e lógica.** Modal registra os cinco campos e valida valor, categoria, conta e descrição. | Nenhuma. Adicionar teste automatizado para persistência completa do lançamento. |
| RF06 - Edição e remoção de lançamentos | Permitir editar e confirmar/remover lançamentos | **Aprovado por implementação.** A tela possui modal de edição e exclusão com confirmação. | Adicionar testes automatizados de atualização, remoção e autorização. |
| RF07 - Filtros e pesquisa de lançamentos | Filtrar por período, categoria, conta, tipo e texto | **Aprovado por implementação.** Pesquisa por descrição/documento/valor e todos os filtros estão implementados. | Tornar o período dinâmico em vez de fixar Novembro/Outubro de 2026. |
| RF08 - Painel financeiro | Exibir receitas, despesas, lucro e saldo do período | **Aprovado automatizado.** O teste consolidou receita, despesa, lucro e saldo; casos vazios também retornaram zero e saúde "Sem dados". | Nenhuma. |
| RF09 - Catálogo de itens de equivalência | Disponibilizar itens com preço de referência | **Aprovado por implementação e testes.** Itens padrão e calculadoras de equivalência estão presentes. | Nenhuma. |
| RF10 - Itens separados para despesa e lucro | Permitir escolher unidades independentes para despesas e lucro | **Aprovado por implementação.** Existem seletores independentes para `DESPESA` e `LUCRO`. | Nenhuma. |
| RF11 - Cadastro de itens próprios da empresa | Permitir cadastrar unidade personalizada | **Aprovado por implementação.** Interface e persistência por empresa possuem ação para cadastrar item próprio. | Validar também preço maior que zero e nome duplicado. |
| RF12 - Equivalência junto ao valor em reais | Exibir quantidade tangível e valor em reais simultaneamente | **Aprovado automatizado e por implementação.** Cálculo tangível e formatação em reais passaram nos testes. | Nenhuma. |
| RF13 - Relatório comparativo com causas e dicas | Comparar atual/anterior e apresentar causas da variação e dicas práticas | **Aprovado automatizado.** Relatório comparativo foi gerado com lucro, causas, dicas e dados agregados por categoria. | Nenhuma. |
| RF14 - Histórico de relatórios gerados | Manter e consultar relatórios anteriores | **Aprovado por implementação.** Existe estado persistente e seção de relatórios arquivados. | Criar testes para persistência e isolamento por empresa. |
| RF15 - Fonte, tema e redução de animações | Ajustar tamanho da fonte, claro/escuro/alto contraste e animações | **Aprovado parcialmente.** Preferências são persistidas e aplicadas a classes CSS; a aparência deve ser confirmada manualmente em todos os temas. | Automatizar testes visuais por tema e registrar contraste medido. |
| RF16 - Gráfico com descrição textual e tabela equivalente | Disponibilizar gráfico acessível e tabela com mesmos dados | **Aprovado por implementação.** Gráfico SVG possui alternativa textual e a interface alterna para tabela com cabeçalhos e `aria`. | Executar teste com leitor de tela real e teclado. |
| RF17 - Exportação de lançamentos em CSV | Gerar arquivo CSV dos lançamentos filtrados | **Aprovado por implementação.** Exportador gera BOM UTF-8, delimitador `;`, escapamento de aspas e nome com data. | Adicionar teste automatizado com documentos/descrições contendo aspas, acentos e injeção de fórmula. |

| teste | resultado esperado | resultado | correção sugerida |
|---|---|---|---|
| RNF01 - Contraste 4,5:1 | Garantir contraste mínimo em texto normal | **Verificação parcial.** Existem tema claro, escuro, alto contraste e foco visível, mas não foi executado validador automático nem medição em todos os estados. | Executar axe/WCAG em todas as telas e corrigir pares abaixo de 4,5:1. |
| RNF01 - Navegação por teclado e foco | Todos os controles devem ser alcançáveis e mostrar foco visível | **Verificação parcial.** Existem classes `focus-visible` e rótulos `aria`; não houve teste físico de teclado em todas as telas. | Criar bateria Playwright/Browser com Tab, Enter, Escape e foco em modal. |
| RNF01 - Compatibilidade com leitores de tela | Controles e regiões principais devem ter nomes, estados e estrutura acessíveis | **Verificação parcial.** Foram encontrados `aria-label`, `aria-modal`, `role=dialog`, `tablist`, `tabpanel` e tabelas com `scope/caption`. | Testar com NVDA/VoiceOver e revisar foco/retorno ao fechar modais. |
| RNF02 - Página principal em até 3 segundos | Aplicação principal disponível em até 3 segundos | **Verificação parcial.** Preview respondeu HTTP 200 e o build levou 5,78 s, mas o tempo não foi medido em navegador final com desempenho real. | Medir Core Web Vitals em 360 px e desktop com rede limitada; investigar assets maiores que 3 s. |
| RNF03 - Comunicação HTTPS | Dados de produção devem trafegar por HTTPS | **Não verificável no ambiente local.** O preview HTTP é local; o README não comprova domínio HTTPS implantado. | Implantar em HTTPS e bloquear HTTP por redirecionamento/HSTS. |
| RNF03 - Senhas com hash | Senhas não podem ficar em texto puro | **Aprovado automatizado.** Hash PBKDF2 com salt, migração de conta legada e rejeição de senha incorreta passaram. | Nenhuma. Migrar definitivamente e remover a chave legada após período de compatibilidade. |
| RNF03 - RLS | Dados devem ser isolados por empresa no banco | **Aprovado estruturalmente no schema.** RLS está habilitado nas tabelas do DER e políticas filtram por empresa ou usuário autenticado. | Implantar o schema e testar usuários reais no Supabase; há revisão adicional necessária nas operações `INSERT/UPDATE/DELETE` das políticas `for all`. |
| RNF04 - Privacidade da IA | Enviar apenas dados agregados por categoria/período | **Aprovado automatizado por inspeção.** Geração agrega receitas/despesas por categoria sem descrições ou nomes individuais no payload agregado. | Nenhuma. Documentar o payload efetivo e impedir qualquer fallback de dados individuais. |
| RNF05 - Interface em português do Brasil | Toda a interface principal deve usar pt-BR | **Aprovado por inspeção.** Rótulos, mensagens e máscaras principais estão em português do Brasil. | Revisar textos ingleses residuais e padronizar linguagem de confirmação/erro. |
| RNF05 - Lançamento em até 3 interações | Criar lançamento a partir do painel em até 3 ações do usuário | **Aprovado parcialmente por implementação.** Novo lançamento possui três passos, mas a ação depende de abertura da tela/modal antes dos passos. | Manter atalho direto no painel e medir interação real; considerar persistência em cada confirmação. |
| RNF06 - Responsividade 360 px a 1920 px | Layout utilizável em toda a faixa | **Verificação parcial.** Código usa Tailwind responsivo, mas não foi feito teste visual em 360 px e 1920 px. | Executar Playwright em 360, 768, 1280 e 1920 px e corrigir overflow. |
| RNF07 - Compatibilidade Chrome/Firefox/Edge/Safari | Suporte às duas últimas versões dos quatro navegadores | **Não comprovado no ambiente atual.** O bundle foi compilado, mas não houve execução multiplataforma. | Executar testes em Playwright BrowserStack/local e cobrir login, lançamento, exportação e modal. |
| RNF08 - TypeScript, ESLint, Prettier e testes | Código em TypeScript com qualidade e testes das regras principais | **Aprovado parcialmente.** O projeto usa TypeScript estrito e Vitest; não existem scripts configurados de ESLint/Prettier no `package.json`. | Configurar ESLint e Prettier, scripts `lint`/`format` e integrações em CI. |

| teste | resultado esperado | resultado | correção sugerida |
|---|---|---|---|
| Perfil ADMIN | Pode gerenciar empresa, equipe e dados financeiros | **Aprovado automatizado.** Cadastro inicial é ADMIN; CRUD de funcionários só é permitido a administrador da própria empresa. | Nenhuma. |
| Perfil FINANCEIRO | Pode registrar/editar movimentações, contas, categorias, equivalências e relatórios após aprovação | **Aprovado automatizado/parcial.** Permissão financeira é concedida somente com aprovação sensível; não há teste de cada ação CRUD no contexto. | Cobrir com testes de UI/contexto todas as operações financeiras permitidas. |
| Perfil LEITOR | Pode consultar painel, lançamentos e relatórios sem alterar dados | **Aprovado parcialmente.** Usuário LEITOR é tratado como somente leitura; ações financeiras ficam bloqueadas. | Automatizar tentativa de cada ação mutável e confirmar ausência de botões/controladores ativos. |
| Acesso sensível por administrador | Solicitação pode ser aprovada, negada ou revogada apenas por ADMIN da mesma empresa | **Aprovado automatizado.** Testes cobriram aprovação, revogação, segurança entre empresas e criação de solicitação duplicada. | Nenhuma. |
| Isolamento de dados entre empresas | Usuário não pode enxergar nem alterar dados de outra empresa | **Aprovado automatizado.** Dados compartilhados dentro da empresa passaram; funcionário/admin de outra empresa não conseguiu alterar usuário da empresa alvo. | Validar todas as entidades no Supabase implantado, não apenas os testes de localStorage. |
| Sessão autenticada | Sessão expirar após 15 minutos sem atividade e migrar sessões legadas | **Aprovado automatizado.** Expiração no limite, contagem por atividade e migração sem desconectar passaram. | Nenhuma. |
| Exportação segura de conteúdo | CSV não deve quebrar com separadores, aspas e acentos | **Não comprovado por teste automatizado.** O código usa `;`, BOM, escape de aspas e nome seguro. | Adicionar teste específico e neutralizar fórmulas iniciadas por `=`, `+`, `-` e `@` em campos livres. |
| Compilação e testes | Nenhuma falha de TypeScript/Vite/Vitest | **Aprovado.** Build concluiu em 5,78 s e os 25 testes passaram em 3,60 s. | Nenhuma. |
>>>>>>> fd054225e655feaeab60ff93cfbe974cf2fa341e
