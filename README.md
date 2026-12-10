<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&height=180&color=0:065F46,100:10B981&section=header&text=Finance&fontSize=54&fontColor=ffffff&animation=fadeIn" alt="Cabeçalho animado verde do Finance"/>

<div align="center">

<img src="https://readme-typing-svg.herokuapp.com?font=Fira+Code&size=22&duration=3000&pause=1000&color=065F46&center=true&vCenter=true&width=800&lines=Organiza%C3%A7%C3%A3o+financeira+mais+clara;Receitas+%7C+Despesas+%7C+Relat%C3%B3rios;Acompanhe+o+neg%C3%B3cio+com+mais+clareza" alt="Texto animado sobre os recursos do Finance"/>

</div>

<h1 align="center">💹 Finance</h1>

**Finance** é uma aplicação web de demonstração para organizar as movimentações financeiras de uma empresa. Ela reúne receitas, despesas, contas e categorias em um painel e também permite traduzir valores em unidades do cotidiano, como equipamentos ou itens cadastrados pela própria empresa.

> **Estado do projeto:** versão acadêmica demonstrativa (v0.1.0). O aplicativo funciona no navegador e salva os dados localmente. Não use dados financeiros reais nem credenciais importantes.

| Informação | Detalhe |
|---|---|
| Instituição / curso | SENAI / Desenvolvimento de Sistemas |
| Scrum Master | Filipe A. Reis |
| Colaboradores | Vinicius E. Pini e Pedro H. C. de Oliveira |
| Professor | Diogo T. Barbosa |
| Repositório | [frxs-dev/Projeto-final](https://github.com/frxs-dev/Projeto-final) |
| Protótipo | [Abrir protótipo no Stitch](https://stitch.google.com/preview/7060661950315559501?node-id=48141c7098924df69702c7c2e1d2e993) |

## O que você pode fazer

- **Acompanhar o negócio no Painel Geral:** consultar receitas, despesas, lucro, saldo e movimentações recentes. O período pode ser visualizado por mês, trimestre ou ano.
- **Registrar e localizar movimentações:** cadastrar receitas e despesas, editar ou excluir lançamentos, combinar filtros e exportar o resultado filtrado em CSV.
- **Organizar contas e categorias:** criar contas do tipo banco, caixa ou cartão e classificar categorias como receita ou despesa.
- **Entender os valores por equivalência:** escolher unidades já cadastradas para representar despesas e lucro, ou cadastrar uma unidade própria com seu preço de referência. Os valores em reais continuam sendo exibidos.
- **Comparar períodos:** gerar relatórios comparativos com totais, variações por categoria e explicações e sugestões baseadas em regras locais. O histórico de relatórios fica disponível na própria tela.
- **Análise automática com o Thiago (IA via n8n):** ao selecionar ou gerar um relatório na tela **Relatórios IA**, o agente Thiago analisa automaticamente os números e variações por categoria via webhook n8n e gera dicas práticas com base nos dados do relatório, com opção de reanálise sob demanda.
- **Gerenciar acessos da equipe:** administradores podem cadastrar, editar e remover funcionários e definir seu perfil de acesso.
- **Autorizar acesso a dados sensíveis:** usuários Financeiro e Leitor solicitam acesso; o administrador da empresa pode aprovar, negar ou revogar a autorização. Sem aprovação, as telas financeiras ficam bloqueadas.
- **Liberações do Supervisor:** qualquer usuário pode solicitar liberação para operações críticas (movimentações de alto valor, exclusões, exportações sensíveis) diretamente pelo site na tela **Liberações Supervisor**, onde o administrador (supervisor) aprova ou nega com registro de observação e histórico.
- **Personalizar a acessibilidade:** escolher tema claro, escuro ou alto contraste; ajustar o tamanho da fonte; reduzir animações; usar fonte simples; ampliar o espaçamento entre linhas; sublinhar links; destacar o foco do teclado e aumentar áreas de clique.
- **Proteger a sessão de demonstração:** senhas de novas contas são armazenadas como hashes PBKDF2 com salt individual, contas antigas são atualizadas no primeiro login e sessões expiram após 15 minutos sem atividade.
- **Consultar orientações na interface:** ícones de interrogação mostram explicações ao passar o mouse, focar com o teclado ou tocar/clicar.
- **Consultar indicadores fiscais:** visualizar estimativas e alertas de faturamento para apoiar o acompanhamento de MEI e Simples Nacional.

### Perfis de acesso

| Perfil | Permissões principais |
|---|---|
| **Administrador (ADMIN)** | Gerencia a empresa, a equipe e as informações financeiras. |
| **Financeiro (FINANCEIRO)** | Registra e edita movimentações, contas, categorias, equivalências e relatórios. |
| **Leitor (LEITOR)** | Consulta o painel, os lançamentos e os relatórios, sem alterar informações financeiras. |

O primeiro usuário criado para uma empresa recebe o perfil de administrador.

Além das permissões do perfil, o acesso às informações financeiras exige aprovação explícita de um administrador. O pedido fica disponível para análise na tela **Equipe & Usuários**.

## Executar o projeto

### Execução rápida no Windows (1 clique)

Você pode iniciar o projeto em qualquer máquina Windows (com Node.js 18+ instalado) apenas clicando duas vezes no arquivo:

```text
iniciar-servidor.bat
```

Ele verifica o Node.js, instala as dependências automaticamente na primeira execução (`npm install`), inicia o servidor local na porta `3000` e abre o navegador em `http://localhost:3000`.

### Requisitos

- Node.js 18 ou superior
- npm

### Instalar dependências

```bash
npm install
```

### Iniciar em desenvolvimento

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador.

### Acesso de demonstração

Na tela de login, use:

- **E-mail:** `filipe@gmail.com`
- **Senha:** `123456`

Também é possível criar uma conta de demonstração pela opção **Criar conta**. O cadastro inicial cria uma empresa e seu primeiro usuário administrador.

## Comandos disponíveis

| Comando | Para que serve |
|---|---|
| `npm run dev` | Inicia o servidor de desenvolvimento na porta 3000. |
| `npm test` | Executa os testes automatizados com Vitest. |
| `npm run build` | Verifica os tipos TypeScript e gera a versão de produção. |
| `npm run preview` | Abre localmente a versão de produção gerada pelo build. |

## Como os dados e os relatórios funcionam

- **Armazenamento:** contas, dados financeiros e preferências são mantidos no `localStorage` do navegador. Eles não são sincronizados entre computadores ou navegadores.
- **Autenticação:** login e cadastro são locais e servem para demonstração; não há um serviço de autenticação conectado. Senhas de contas cadastradas usam PBKDF2 com salt individual. Senhas antigas em texto puro são migradas após um login correto; a conta demo continua usando a credencial pública `123456`.
- **Sessão:** o acesso é encerrado automaticamente após 15 minutos sem atividade.
- **Relatórios e Thiago (IA):** os relatórios comparativos calculam variações com regras locais e, na tela **Relatórios IA**, integram-se automaticamente ao agente Thiago via webhook n8n (`VITE_THIAGO_WEBHOOK_URL`, padrão `http://localhost:5678/webhook/thiago-finance`) para gerar análises e dicas baseadas nos números do relatório ativo.
- **Indicadores fiscais:** são estimativas para acompanhamento e não substituem orientação contábil. O cálculo atual cobre MEI e Simples Nacional; confirme os valores e regras aplicáveis com um profissional.
- **Supabase / PostgreSQL:** [supabase/schema.sql](supabase/schema.sql) define a estrutura completa de banco de dados com Row Level Security (RLS), incluindo preferências de acessibilidade (`usuario`), relatórios com causas e dicas (`relatorio`), controle de acesso a dados sensíveis (`solicitacao_acesso_sensivel`), liberações do supervisor (`pedido_liberacao_supervisor`), trilha de auditoria imutável (`audit_log`) e dupla confirmação para ações críticas (`confirmacao_sensivel`). O aplicativo web atual funciona localmente no navegador (`localStorage`), enquanto o workflow n8n do Thiago (`../Thiago-workflow.json`) integra-se diretamente ao PostgreSQL via queries parametrizadas, mascaramento LGPD e validação 2FA.
- **Limites de segurança:** a proteção de senha, a expiração de sessão e o fluxo de aprovação reduzem riscos básicos, mas o `localStorage` e os controles de perfil podem ser alterados por quem controla o navegador. Pedidos não são enviados como notificações nem sincronizados entre dispositivos. Não existe validação de permissões no servidor; não use esta versão em produção nem com informações sensíveis.

## Tecnologias

- **React 18** e **TypeScript** para a interface e as regras da aplicação.
- **Vite** para desenvolvimento e build.
- **Tailwind CSS** para estilos e temas.
- **Lucide React** e **Material Symbols** para ícones.
- **Vitest** para testes automatizados.
- **localStorage** para persistência local da demonstração.

## Organização do código

```text
src/
├── components/
│   ├── common/       # Logo, ajuda contextual e componentes acessíveis
│   ├── layout/       # Cabeçalho e navegação lateral
│   └── modals/       # Formulários em janelas modais
├── context/          # Estado global e permissões
├── services/         # Persistência, cálculos, relatórios e exportação
├── types/            # Tipos compartilhados da aplicação
├── views/            # Telas do painel, lançamentos e configurações
└── __tests__/        # Testes de regras de negócio e armazenamento

supabase/
└── schema.sql        # Esquema completo PostgreSQL/Supabase com RLS

iniciar-servidor.bat  # Script Windows para iniciar o mini servidor local
```

## Equipe do projeto

Desenvolvido como projeto acadêmico do curso de Desenvolvimento de Sistemas do SENAI por Filipe A. Reis, Vinicius E. Pini e Pedro H. C. de Oliveira, com orientação do professor Diogo T. Barbosa.

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&height=140&color=0:10B981,100:065F46&section=footer" alt="Rodapé decorativo verde do Finance"/>
