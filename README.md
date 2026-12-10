<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&height=180&color=0:065F46,100:10B981&section=header&text=Finance&fontSize=54&fontColor=ffffff&animation=fadeIn" alt="Cabeçalho animado verde do Finance"/>

<div align="center">

<img src="https://readme-typing-svg.herokuapp.com?font=Fira+Code&size=22&duration=3000&pause=1000&color=065F46&center=true&vCenter=true&width=800&lines=Organiza%C3%A7%C3%A3o+financeira+mais+clara;Receitas+%7C+Despesas+%7C+Relat%C3%B3rios;Acompanhe+o+neg%C3%B3cio+com+mais+clareza" alt="Texto animado sobre os recursos do Finance"/>

</div>
<br>

**Finance** é uma aplicação web de para organizar as movimentações financeiras de uma empresa. Ela reúne receitas, despesas, contas e categorias em um painel e também permite traduzir valores em unidades do cotidiano, como equipamentos ou itens cadastrados pela própria empresa.

> **Estado do projeto:** versão acadêmica demonstrativa (v0.1.0). O aplicativo funciona no navegador e salva os dados localmente. Não use dados financeiros reais nem credenciais importantes.

<br>

| Campo | Informação |
|---|---|
| **Versão** | v0.1.0 |
| **Data** | 12/11/2026 |
| **Scrum Master** | Filipe A. Reis |
| **Colaboradores** | Vinicius E. Pini e Pedro H. C. de Oliveira |
| **Professor(a)** | Diogo T. Barbosa |
| **Instituição / Curso** | SENAI / Desenvolvimento de Sistemas |
| **Repositório** | [frxs-dev/Projeto-final](https://github.com/frxs-dev/Projeto-final) |
| **Protótipo** | [Abrir protótipo no Stitch](https://stitch.google.com/preview/7060661950315559501?node-id=48141c7098924df69702c7c2e1d2e993) |

---

## 1. Apresentação e introdução

### 1.1 Problema

Pequenas e médias empresas precisam controlar receitas e despesas, mas os sistemas disponíveis costumam ter três problemas:

- **Números difíceis de interpretar:** dizer que a empresa gastou R$ 48.000 no mês não deixa claro se isso é muito ou pouco.
- **Relatórios que mostram o quê, mas não o porquê:** o gestor vê que o lucro caiu, mas precisa descobrir sozinho a causa.
- **Pouca acessibilidade:** poucos sistemas empresariais pensam em pessoas com deficiência visual, motora ou cognitiva.

### 1.2 Solução proposta

O **Finance** é uma aplicação web de gestão de contas e despesas empresariais. Além do controle financeiro tradicional (receitas, despesas, categorias e contas), ele oferece três diferenciais:

1. **Equivalências personalizadas:** o cliente escolhe uma unidade para ver seus números. Exemplo: *"Despesas do mês: 12 iPhones (R$ 48.000)"*.
2. **Relatórios explicativos com IA:** a cada período, a IA analisa os dados e diz por que o lucro subiu ou caiu, com dicas para melhorar.
3. **Acessibilidade:** ajuste de fonte, alto contraste, navegação por teclado e gráficos com alternativa em texto.

### 1.3 Objetivos

- Permitir o registro e a organização de receitas, despesas e contas.
- Exibir os resultados em equivalências escolhidas pelo cliente.
- Gerar relatórios que expliquem as variações do lucro.
- Seguir boas práticas de acessibilidade (WCAG 2.1 AA).

### 1.4 Público-alvo

Pequenas e médias empresas, gestores e empreendedores que precisam de controle financeiro simples, sem conhecimento contábil avançado.

---

## 2. Requisitos funcionais

**Prioridade:** **M** = essencial · **S** = importante · **C** = desejável

| ID | Requisito | Prior. |
|---|---|---|
| RF01 | Cadastro e login de usuários com e-mail e senha. | M |
| RF02 | Cadastro da empresa ao criar a conta; o usuário vira administrador. | M |
| RF03 | Cadastro, edição e desativação de **contas financeiras** (caixa, banco, cartão). | M |
| RF04 | Cadastro, edição e desativação de **categorias** de receita e despesa. | M |
| RF05 | Registro de **receitas e despesas** com valor, data, categoria, conta e descrição. | M |
| RF06 | Edição e remoção de lançamentos. | M |
| RF07 | Filtro e pesquisa de lançamentos por período, categoria, conta e tipo. | M |
| RF08 | **Painel** com receitas, despesas, lucro e saldo do período. | M |
| RF09 | **Catálogo de itens de equivalência** (ex.: iPhone, máquina nova) com preço de referência. | M |
| RF10 | Escolha do item de equivalência usado para **despesas** e do usado para **lucro**. | M |
| RF11 | Cadastro de itens de equivalência próprios pela empresa. | S |
| RF12 | Exibição do valor em equivalência **junto** ao valor em reais. | M |
| RF13 | Geração de **relatório de análise** comparando o período atual com o anterior, com as causas da variação do lucro e dicas práticas. | M |
| RF14 | Histórico de relatórios gerados. | S |
| RF15 | Ajuste de **tamanho da fonte**, **tema** (claro, escuro, alto contraste) e **redução de animações**. | M |
| RF16 | Gráficos com descrição em texto e tabela de dados equivalente. | M |
| RF17 | Exportação de lançamentos em CSV. | C |

---

## 3. Requisitos não funcionais

| ID | Categoria | Requisito |
|---|---|---|
| RNF01 | **Acessibilidade** | Seguir WCAG 2.1 nível AA: contraste mínimo de 4,5:1, navegação por teclado, foco visível e compatibilidade com leitores de tela. |
| RNF02 | **Desempenho** | Páginas principais carregando em até 3 segundos. |
| RNF03 | **Segurança** | Comunicação via HTTPS, senhas com hash (Supabase Auth) e acesso aos dados protegido por Row Level Security (RLS). |
| RNF04 | **Privacidade** | À IA são enviados apenas dados agregados (totais por categoria e período), nunca descrições ou nomes. Tratamento de dados conforme a LGPD. |
| RNF05 | **Usabilidade** | Interface em português do Brasil. Registrar um lançamento em até 3 interações a partir do painel. |
| RNF06 | **Responsividade** | Funcionar em telas de 360 px a 1920 px. |
| RNF07 | **Compatibilidade** | Funcionar nas duas últimas versões de Chrome, Firefox, Edge e Safari. |
| RNF08 | **Manutenibilidade** | Código em TypeScript, com ESLint e Prettier, e testes nas regras de negócio principais. |

---

## 4. Perfis de acesso

| Perfil | Permissões principais |
|---|---|
| **Administrador (ADMIN)** | Gerencia a empresa, a equipe e as informações financeiras. |
| **Financeiro (FINANCEIRO)** | Registra e edita movimentações, contas, categorias, equivalências e relatórios. |
| **Leitor (LEITOR)** | Consulta o painel, os lançamentos e os relatórios, sem alterar informações financeiras. |

O primeiro usuário criado para uma empresa recebe o perfil de administrador.

Além das permissões do perfil, o acesso às informações financeiras exige aprovação explícita de um administrador. O pedido fica disponível para análise na tela **Equipe & Usuários**.

---

## 5. Diagrama de entidades e relacionamentos (DER)

```mermaid
erDiagram
    EMPRESA ||--o{ USUARIO : "tem"
    EMPRESA ||--o{ CONTA_FINANCEIRA : "possui"
    EMPRESA ||--o{ CATEGORIA : "possui"
    EMPRESA ||--o{ LANCAMENTO : "registra"
    EMPRESA ||--o{ ITEM_EQUIVALENCIA : "personaliza"
    EMPRESA ||--o{ CONFIG_EQUIVALENCIA : "define"
    EMPRESA ||--o{ RELATORIO : "recebe"
    USUARIO ||--o{ LANCAMENTO : "cria"
    CONTA_FINANCEIRA ||--o{ LANCAMENTO : "movimenta"
    CATEGORIA ||--o{ LANCAMENTO : "classifica"
    ITEM_EQUIVALENCIA ||--o{ CONFIG_EQUIVALENCIA : "usado em"

    EMPRESA {
        uuid id PK
        string nome
        string cnpj UK
        timestamp criado_em
    }
    USUARIO {
        uuid id PK
        uuid empresa_id FK
        string nome
        string email UK
        string papel "ADMIN, FINANCEIRO ou LEITOR"
        int tamanho_fonte
        string tema "CLARO, ESCURO ou ALTO_CONTRASTE"
        boolean reduzir_animacoes
    }
    CONTA_FINANCEIRA {
        uuid id PK
        uuid empresa_id FK
        string nome
        string tipo "CAIXA, BANCO ou CARTAO"
        boolean ativa
    }
    CATEGORIA {
        uuid id PK
        uuid empresa_id FK
        string nome
        string tipo "RECEITA ou DESPESA"
        boolean ativa
    }
    LANCAMENTO {
        uuid id PK
        uuid empresa_id FK
        uuid conta_id FK
        uuid categoria_id FK
        uuid criado_por FK
        string tipo "RECEITA ou DESPESA"
        numeric valor
        date data
        string descricao
    }
    ITEM_EQUIVALENCIA {
        uuid id PK
        uuid empresa_id FK "nulo = catálogo padrão"
        string nome
        numeric preco_referencia
    }
    CONFIG_EQUIVALENCIA {
        uuid id PK
        uuid empresa_id FK
        uuid item_id FK
        string aplicacao "DESPESA ou LUCRO"
    }
    RELATORIO {
        uuid id PK
        uuid empresa_id FK
        date periodo_inicio
        date periodo_fim
        numeric lucro_atual
        numeric lucro_anterior
        text analise "causas e dicas geradas pela IA"
        timestamp gerado_em
    }
```

**Observações:**

- Itens de equivalência com `empresa_id` nulo formam o **catálogo padrão**; os com `empresa_id` preenchido são **personalizados** da empresa.
- `CONFIG_EQUIVALENCIA` define qual item é usado para despesas e qual é usado para lucro (RN10).
- As preferências de acessibilidade ficam no próprio `USUARIO` para simplificar o modelo.

---

## 5. Tecnologias Utilizadas

| Tecnologia | Finalidade no Projeto | Por que foi escolhida |
|---|---|---|
| **React 18** | Construção da interface e componentes reutilizáveis | Biblioteca madura e declarativa, ideal para dashboards interativos, modais e atualização reativa dos dados financeiros. |
| **TypeScript 5** | Tipagem estática em toda a aplicação (`src/`) | Garante segurança nas regras financeiras, entidades (`Empresa`, `Usuario`, `Lancamento`) e controle de permissões (`ADMIN`, `FINANCEIRO`, `LEITOR`), evitando falhas em tempo de execução. |
| **Vite 6** | Empacotador (bundler) e servidor de desenvolvimento | Proporciona inicialização instantânea, HMR rápido e build de produção otimizado. |
| **Tailwind CSS 3** (+ `clsx`, `tailwind-merge`) | Estilização, responsividade e sistema de temas | Acelera a construção de interfaces responsivas (`360px` a `1920px`) e permite troca dinâmica de temas (`Claro`, `Escuro`, `Alto Contraste`) e escala de fonte (WCAG 2.1 AA). |
| **Lucide React & Material Symbols** | Iconografia da interface | Ícones vetoriais leves e consistentes para facilitar a leitura visual de ações, categorias e equivalências. |
| **Vitest 3** | Suíte de testes unitários (`src/__tests__/`) | Integração nativa com o Vite e execução rápida para validar cálculos financeiros, equivalências, isolamento por empresa e regras de acesso. |
| **LocalStorage + PostgreSQL / Supabase** | Persistência local imediata e schema pronto para nuvem | O `localStorage` permite demonstrar e operar o sistema no navegador sem servidor externo; o script [supabase/schema.sql](supabase/schema.sql) em PostgreSQL prepara o ambiente de produção com autenticação e **Row Level Security (RLS)**. |

---

### Execução rápida no Windows (1 clique)

Você pode iniciar o projeto em qualquer máquina Windows (com Node.js 18+ instalado) apenas clicando duas vezes no arquivo:

```text
iniciar-servidor.bat
```

Ele verifica o Node.js, instala as dependências automaticamente na primeira execução (`npm install`), inicia o servidor local na porta `3000` e abre o navegador em `http://localhost:3000`.

### Requisitos

```
├── .gitignore
├── index.html                   # HTML base com tipografia e Material Symbols
├── package.json                 # Dependências e scripts (Vite, React, Vitest, Tailwind)
├── tailwind.config.js           # Design tokens, paleta titanium e cores acessíveis
├── tsconfig.json                # Configuração estrita do TypeScript
├── vite.config.ts               # Bundler Vite configurado
├── supabase/
│   └── schema.sql               # Script PostgreSQL com tabelas DER e Row Level Security (RLS)
└── src/
    ├── main.tsx                 # Entrada React 18 com AppProvider
    ├── App.tsx                  # Roteador de telas e layout estrutural
    ├── index.css                # Estilos globais, temas (Escuro, Claro, Alto Contraste) e WCAG
    ├── types/
    │   └── index.ts             # Tipos TypeScript de todas as entidades do DER
    ├── context/
    │   └── AppContext.tsx       # Estado global, persistência e alternadores de acessibilidade
    ├── services/
    │   ├── storage.ts           # Banco de dados local com seed e cálculo de métricas (RF08)
    │   ├── equivalenceEngine.ts # Motor de conversão em objetos tangíveis (RF09-RF12)
    │   ├── aiReportService.ts   # Diagnóstico causal por IA e privacidade LGPD (RF13, RNF04)
    │   ├── simplesNacionalService.ts # Motor de monitoramento fiscal MEI / ME (Simples Nacional)
    │   └── exportService.ts     # Exportação de extrato em formato CSV (RF17)
    ├── components/
    │   ├── layout/
    │   │   ├── Header.tsx       # Top bar com dados cadastrais e barra rápida de acessibilidade
    │   │   └── Sidebar.tsx      # Menu executivo com badges RLS e WCAG 2.1 AA
    │   ├── common/
    │   │   └── AccessibleChartTable.tsx # Alternador Gráfico SVG vs Tabela Acessível (RF16)
    │   └── modals/
    │       └── NovoLancamentoModal.tsx  # Registro de movimentação em 3 passos rápidos (RNF05)
    ├── views/
    │   ├── DashboardView.tsx    # Painel Geral com KPIs e equivalências (RF08, RF12)
    │   ├── LancamentosView.tsx  # Filtro, pesquisa, extrato e exportação CSV (RF05, RF06, RF07, RF17)
    │   ├── ContasCategoriasView.tsx # Gestão de contas e categorias (RF03, RF04)
    │   ├── EquivalenciasView.tsx    # Catálogo e configurador de unidades ativas (RF09, RF10, RF11)
    │   ├── RelatoriosIAView.tsx # Relatórios comparativos causais e histórico (RF13, RF14, RNF04)
    │   ├── AcessibilidadeConfigView.tsx # Ergonomia, WCAG e fiscalidade Simples Nacional (RF15)
    │   └── AuthView.tsx         # Login, criação de empresa e troca de perfil de acesso (RF01, RF02)
    └── __tests__/
        └── businessLogic.test.ts # Suíte de testes unitários automatizados
```

---

## 7. Instruções de Execução & Testes

### Pré-requisitos
- **Node.js** v18+ (testado em v24.19.0)
- **NPM** ou gerenciador de pacotes equivalente

### Instalação de dependências
```bash
npm install
```

### Executar em modo desenvolvimento
```bash
npm run dev
```
O servidor de desenvolvimento iniciará na porta `3000` (ex.: `http://localhost:3000`).

### Executar suíte de testes automatizados (Vitest)
```bash
npm test
```
A suíte valida os cálculos de equivalência tangível, regras de negócio fiscais do MEI / Simples Nacional, agregação de dados LGPD e métricas do painel financeiro.

### Compilação de Produção
```bash
npm run build
```

### Preview Local de Produção
```bash
npm run preview
```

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


<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&height=140&color=0:10B981,100:065F46&section=footer" alt="Rodapé decorativo verde do Finance"/>
