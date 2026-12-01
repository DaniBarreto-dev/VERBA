# VERBA

## Sistema web de gestão financeira pessoal

**Trabalho de Conclusão de Curso — SENAI · Desenvolvimento de Sistemas**  
**Autores:** Daniel Barreto de Paula, Vinicius e João Marcos  
**Aplicação publicada:** [verba-tcc-senai.lovable.app](https://verba-tcc-senai.lovable.app)  
**Documentação atualizada em:** 01/12/2026

O VERBA permite registrar receitas e despesas, acompanhar o saldo e analisar os gastos por categoria e período. O cadastro, o login e o armazenamento das transações utilizam **Lovable Cloud com PostgreSQL**, com dados isolados por usuário.

> **Importante:** A gestão financeira é real, mas o **Open Finance é uma simulação acadêmica**. Importa dados fictícios apenas quando o usuário aciona esse recurso. Não conecta contas bancárias reais, não consulta extratos oficiais e não movimenta dinheiro.

---

## Sumário

- [1. Apresentação e objetivos](#1-apresentação-e-objetivos)
- [2. Funcionalidades atuais](#2-funcionalidades-atuais)
- [3. Histórico das melhorias](#3-histórico-das-melhorias)
- [4. Tecnologias e arquitetura](#4-tecnologias-e-arquitetura)
- [5. Modelo de dados](#5-modelo-de-dados)
- [6. Como iniciar no computador](#6-como-iniciar-no-computador)
- [7. Testes e validação](#7-testes-e-validação)
- [8. Segurança, privacidade e LGPD](#8-segurança-privacidade-e-lgpd)
- [9. Limitações e próximos passos](#9-limitações-e-próximos-passos)
- [10. Roteiro de apresentação do TCC](#10-roteiro-de-apresentação-do-tcc)

---

## 1. Apresentação e objetivos

### Problema e justificativa

A falta de organização financeira dificulta o acompanhamento de receitas, despesas e hábitos de consumo. Informações dispersas entre diferentes instituições bancárias e registros manuais comprometem a compreensão do destino dos recursos financeiros.

O projeto propõe um ambiente acessível, em português brasileiro, para centralizar os registros e apresentar indicadores visuais. Foi desenvolvido como TCC para aplicar conhecimentos de desenvolvimento web, bancos de dados relacionais, autenticação, segurança e testes automatizados.

### Objetivo geral

Desenvolver uma aplicação web para organizar movimentações financeiras pessoais e facilitar a análise de receitas, despesas e saldo em um único ambiente.

### Objetivos específicos

- Permitir o cadastro e o acesso individual com e-mail e senha.
- Salvar, editar e excluir movimentações de forma persistente na nuvem.
- Isolar os dados financeiros de cada usuário por meio de políticas de segurança.
- Apresentar indicadores e gráficos interativos baseados nas transações registradas.
- Filtrar os dados por mês/ano e exportar relatórios em formato CSV.
- Demonstrar uma jornada de consentimento inspirada no Open Finance brasileiro.
- Oferecer uma interface responsiva, acessível e adaptada a computadores e dispositivos móveis.

---

## 2. Funcionalidades atuais

| Recurso | Funcionamento |
| :--- | :--- |
| **Cadastro e login** | Nome, e-mail e senha, com autenticação real, persistência de sessão e opção de sair |
| **Recuperação de senha** | Fluxo completo via e-mail através da opção *"Esqueceu a senha?"* com página para definição de nova senha |
| **Conta nova zerada** | Sem movimentações automáticas; saldo, entradas e saídas iniciam em R$ 0,00 |
| **Persistência na nuvem** | Transações adicionadas, editadas ou excluídas permanecem atualizadas após recarregar a página |
| **Painel financeiro** | Cálculo automático do saldo registrado, total de entradas e total de saídas |
| **Transações (CRUD completo)** | Criar, listar, editar (ícone de lápis) e excluir receitas/despesas, com recálculo imediato dos totais |
| **Busca e filtros** | Pesquisa dinâmica por descrição e seleção entre todas as movimentações, entradas ou saídas |
| **Filtro mensal** | Seleção de mês/ano ou *"Todos os períodos"* (opção inicial padrão) |
| **Gráficos interativos** | Distribuição de despesas por categoria (rosca) e comparação mensal entre entradas e saídas (barras) |
| **Relatório CSV** | Download compatível com Excel no padrão brasileiro e limitado ao período selecionado |
| **Open Finance simulado** | Escolha de banco, consentimento demonstrativo, carregamento e importação de quatro movimentos fictícios |
| **Identificação do banco** | As transações importadas exibem a etiqueta da instituição financeira de origem |
| **Aparência e acessibilidade** | Alternância entre tema claro e escuro, layout responsivo e favicon personalizado |

### Filtro por período

O período selecionado aplica-se simultaneamente aos cartões de indicadores, gráficos, tabela e exportação CSV. O saldo mensal representa **entradas menos saídas daquele mês**, e não um saldo bancário acumulado. Os períodos disponíveis incluem os meses com transações registradas e os seis meses mais recentes.

A pesquisa por descrição e o filtro de entradas/saídas afetam apenas a visualização da tabela. O arquivo CSV exporta **todas as transações do período selecionado**, independentemente desses dois filtros.

### Exportação CSV

O botão **Exportar relatório** gera um arquivo `.csv` (não gera arquivos nativos `.xlsx` ou `.pdf`). O documento contém descrição, categoria, data, tipo e valor, com as seguintes especificações:

- Separador de campos por ponto e vírgula (`;`).
- Datas no formato `dd/mm/aaaa` e valores numéricos com vírgula decimal.
- Codificação UTF-8 com BOM para preservar a acentuação no Microsoft Excel.
- Movimentações ordenadas da mais recente para a mais antiga.

Caso não existam transações no período selecionado, o botão permanece desativado. Se o Excel abrir todos os dados em uma única coluna, utilize **Dados → De Texto/CSV**, selecione a codificação UTF-8 e o delimitador ponto e vírgula.

### Open Finance acadêmico

As instituições contempladas na simulação são **Nubank, Itaú, Bradesco, Banco do Brasil e Banco Inter**. A seleção e a autorização são estritamente demonstrativas, sem autenticação junto às instituições bancárias. Os movimentos importados são salvos como transações na conta do usuário.

A tabela `bank_connections` existe no banco de dados, mas o fluxo atual **não grava nem administra conexões bancárias**. Ainda não existe painel de contas conectadas, sincronização contínua ou revogação de consentimento. Repetir a simulação para o mesmo banco pode importar movimentos duplicados.

---

## 3. Histórico das melhorias

1. **Versão inicial:** Interface de acesso demonstrativo, painel, oito movimentações de exemplo, gráficos, busca, inclusão/exclusão e temas.
2. **Open Finance simulado:** Jornada de escolha de banco e consentimento, com importação de movimentos de demonstração.
3. **Lovable Cloud:** Substituição do acesso demonstrativo por cadastro/login reais e persistência individual das transações.
4. **Contas novas zeradas:** Remoção da inserção automática de exemplos no cadastro e dos valores fictícios nos indicadores históricos.
5. **Relatórios:** Exportação CSV com formatação brasileira.
6. **Identidade e origem:** Favicon personalizado e etiqueta da instituição de origem nas transações importadas.
7. **Filtro mensal:** Sincronização de cartões, gráficos, tabela e exportação com o filtro de mês/ano.
8. **Recuperação de senha:** Fluxo de redefinição de senha por e-mail.
9. **Edição de transações (CRUD completo):** Ícone de edição em cada movimentação para alterar valor, descrição, tipo, categoria ou data.
10. **Consolidação da documentação:** Alinhamento do `README.md` com o estado atual de produção, arquitetura e planejamento evolutivo.

---

## 4. Tecnologias e arquitetura

| Tecnologia | Finalidade |
| :--- | :--- |
| **TypeScript 5** | Linguagem principal e tipagem estática |
| **React 19** | Construção da interface e gerenciamento de estado compartilhado |
| **TanStack Start v1 / TanStack Router** | Estrutura da aplicação e gerenciamento de rotas |
| **Vite** | Servidor de desenvolvimento e geração do build |
| **Tailwind CSS v4** | Estilização e temas claro/escuro |
| **shadcn/ui / Radix UI** | Componentes de interface acessíveis (formulários, seletores e modais) |
| **Recharts** | Construção dos gráficos financeiros interativos |
| **Lucide React / Sonner** | Biblioteca de ícones e notificações toast |
| **Lovable Cloud / PostgreSQL** | Autenticação e armazenamento relacional em nuvem |
| **Row Level Security (RLS)** | Políticas de isolamento e controle de acesso por usuário |
| **Vitest / Testing Library** | Testes unitários e de integração automatizados |

```text
CAMADA DE APRESENTAÇÃO (Navegador: React 19 + TypeScript + Tailwind CSS v4)
    │
    ├── Estado compartilhado: sessão e transações
    ├── Modelo financeiro: cálculos, categorias e filtro por período
    ├── Visualização: Recharts + Radix UI
    └── Exportação CSV
    │
    ▼
CAMADA DE APLICAÇÃO E NUVEM (TanStack Start + Lovable Cloud)
    │
    ├── Autenticação e gerenciamento de sessões
    └── Regras de negócio da aplicação
    │
    ▼
CAMADA DE DADOS (PostgreSQL + Row Level Security)
    │
    ├── public.profiles
    ├── public.transactions
    └── public.bank_connections (estrutura preparada para evolução)
```

### Organização do código

```text
src/
  routes/
    __root.tsx                  # Estrutura compartilhada da aplicação
    index.tsx                   # Cadastro e login
    dashboard.tsx               # Painel financeiro principal
  features/finance/
    provider.tsx                # Sessão e leitura/gravação de transações
    model.ts                    # Cálculos financeiros e filtro por período
    charts.tsx                  # Gráficos (rosca e barras)
    transaction-modal.tsx       # Formulário de criação e edição de movimentações
    open-finance.ts             # Dados e lógica da simulação bancária
    open-finance-modal.tsx      # Jornada demonstrativa de consentimento
    export.ts                   # Geração e download do arquivo CSV
    *.test.ts                   # Testes automatizados de finanças e exportação
  integrations/                 # Integração gerenciada com Lovable Cloud
  components/ui/                # Componentes reutilizáveis da interface
  test/                         # Configuração de ambiente e testes de navegação
  styles.css                    # Estilos globais e variáveis de tema
public/
  favicon.ico
```

---

## 5. Modelo de dados

As tabelas da aplicação residem no esquema `public` do PostgreSQL. As credenciais de autenticação são gerenciadas diretamente pelo serviço de autenticação da nuvem.

| Tabela | Campos principais | Finalidade |
| :--- | :--- | :--- |
| `public.profiles` | `id`, `name`, `created_at` | Dados de perfil e nome do usuário |
| `public.transactions` | `id`, `user_id`, `description`, `category`, `date`, `amount`, `type`, `source_bank`, `created_at` | Registro de receitas e despesas |
| `public.bank_connections` | `id`, `user_id`, `bank`, `balance`, `connected_at`, `last_sync` | Estrutura reservada para futuras conexões bancárias persistentes |

Na tabela `transactions`, o campo `type` distingue `income` (receita) de `expense` (despesa). O campo `source_bank` é opcional e identifica a instituição de origem quando a movimentação provém da simulação de Open Finance.

---

## 6. Como iniciar no computador

### 6.1. Pré-requisitos

- **Node.js 22 LTS** (versão `22.12` ou superior), disponível em [nodejs.org](https://nodejs.org/).
- **Git**, disponível em [git-scm.com](https://git-scm.com/).
- **Bun** (opcional), disponível em [bun.sh](https://bun.sh/), caso pretenda utilizar o arquivo `bun.lock`.
- Conexão com a internet e configuração válida do **Lovable Cloud** (o banco de dados roda em nuvem, não sendo necessário instalar o PostgreSQL localmente).

Verifique as versões instaladas no terminal:

```bash
node --version
npm --version
git --version
```

### 6.2. Obter o código

```bash
git clone https://github.com/DaniBarreto-dev/VERBA.git
cd VERBA
```

**Alternativa por ZIP:** Extraia o código baixado do Lovable, abra a pasta no editor (ex.: VS Code) e inicie o terminal na raiz onde se encontra o arquivo `package.json`.

### 6.3. Configurar o ambiente

O cliente utiliza as seguintes variáveis de ambiente:

| Variável | Conteúdo necessário |
| :--- | :--- |
| `VITE_SUPABASE_URL` | Endereço da API do serviço de dados do projeto |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Chave pública (*anon/publishable key*) do projeto |

Se o projeto baixado já contiver o arquivo `.env` configurado, mantenha-o localmente. Caso contrário, crie um arquivo `.env.local` na raiz do projeto com as credenciais do seu ambiente Lovable Cloud.

> **Atenção:** Utilizar as credenciais do ambiente de produção conecta a execução local ao **mesmo banco de dados em nuvem da aplicação publicada**. Qualquer alteração ou exclusão refletir-se-á na aplicação em produção. Utilize sempre uma conta dedicada para testes e nunca publique arquivos `.env` no repositório.

### 6.4. Instalar as dependências

Com **Bun**:

```bash
bun install
```

Ou com **npm**:

```bash
npm install
```

### 6.5. Iniciar o servidor de desenvolvimento

Com **npm**:

```bash
npm run dev -- --port 8080
```

Ou com **Bun**:

```bash
bun run dev --port 8080
```

Acesse **http://localhost:8080** no navegador. Para encerrar o servidor, pressione **Ctrl + C** no terminal.

### 6.6. Executar testes e build

```bash
# Executar suíte de testes com Vitest
npm run test -- --maxWorkers=2
# ou com Bun (não utilize "bun test" diretamente)
bun run test --maxWorkers=2

# Verificar regras de lint
npm run lint

# Gerar build de produção local
npm run build
```

### 6.7. Resolução de problemas frequentes

| Problema | O que verificar |
| :--- | :--- |
| `node` ou `npm` não reconhecido | Instale o Node.js 22 LTS e reinicie o terminal |
| `package.json` não encontrado | Certifique-se de que o terminal está dentro da pasta `VERBA` |
| Erro de versão na instalação | Atualize para o Node.js `22.12` ou superior |
| Falha na autenticação ou conexão | Confirme a conexão com a internet e as variáveis no arquivo `.env` / `.env.local` |
| Porta `8080` ocupada | Indique outra porta livre no comando (ex.: `--port 3000`) |
| Conta nova sem movimentações | Comportamento esperado; novos cadastros iniciam com saldo zerado |
| CSV aberto em uma única coluna no Excel | Importe via **Dados → De Texto/CSV** com UTF-8 e delimitador `;` |

---

## 7. Testes e validação

Os testes automatizados cobrem os cálculos de saldo/receitas/despesas, contas vazias, agregações por categoria e mês, filtro por período, geração de movimentos simulados, formatação do CSV e navegação.

### Checklist manual de aceitação

1. Cadastrar um novo usuário e confirmar o painel sem movimentações e saldo `R$ 0,00`.
2. Fazer login, sair e tentar acessar diretamente a rota `/dashboard` sem sessão ativa.
3. Adicionar uma receita de `R$ 1.000,00` e uma despesa de `R$ 200,00`, confirmando o saldo de `R$ 800,00`.
4. Recarregar a página e verificar a persistência dos dados.
5. Editar o valor de uma movimentação (ícone de lápis) e confirmar a atualização imediata dos cartões e gráficos.
6. Excluir a despesa, recarregar a página e confirmar o saldo de `R$ 1.000,00`.
7. Registrar movimentações em meses distintos e validar o comportamento do seletor de período.
8. Exportar o relatório CSV de um mês específico e conferir os valores no Excel.
9. Testar a pesquisa por descrição e os filtros de entradas/saídas.
10. Utilizar duas contas distintas para validar o isolamento de dados garantido pelas políticas RLS.
11. Executar a simulação de Open Finance e confirmar a importação dos quatro movimentos e a etiqueta da instituição.
12. Validar a responsividade e a alternância entre temas claro e escuro em computador e celular.

---

## 8. Segurança, privacidade e LGPD

- O acesso aos registros depende da sessão autenticada e das políticas **Row Level Security (RLS)** configuradas no PostgreSQL, impedindo que um usuário consulte ou altere dados de terceiros.
- As senhas são geridas exclusivamente pelo serviço de autenticação, não sendo armazenadas nas tabelas públicas nem exportadas em relatórios.
- Chaves privadas e tokens não devem ser expostos no código-fonte ou em capturas de tela.

Como o sistema trata dados pessoais e financeiros, uma futura disponibilização comercial exigirá adequação formal à **Lei Geral de Proteção de Dados Pessoais (LGPD — Lei nº 13.709/2018)**, incluindo publicação de Política de Privacidade, Termos de Uso, definição de bases legais, políticas de retenção e mecanismos automatizados para exclusão definitiva de conta e dados pelo titular.

---

## 9. Limitações e próximos passos

Por se tratar de um projeto acadêmico, existem funcionalidades planeadas para aproximar a plataforma de um produto comercial completo:

1. **Gestão de contas conectadas:** Criar a página *"Minhas Contas"* utilizando a tabela `bank_connections` para listar instituições vinculadas, data de conexão, revogação de consentimento e prevenção de duplicidades na simulação.
2. **Gestão de perfil e conta:** Permitir alteração do nome de exibição, alteração da senha atual e exclusão completa da conta pelo usuário.
3. **Orçamentos e metas financeiras:** Criar a tabela `budgets` para definição de limites mensais de gastos por categoria, com barras de progresso e alertas visuais.
4. **Transações recorrentes:** Criar a tabela `recurring_transactions` para automatizar lançamentos periódicos (salários, aluguéis, assinaturas).
5. **Importação de extratos reais:** Suporte para leitura e pré-visualização de arquivos **OFX** e **CSV** bancários (tabela `import_batches`), com detecção de duplicidades.
6. **Exportação avançada:** Geração nativa de relatórios em **Excel (`.xlsx`)** e **PDF**.
7. **Tratamento de falhas na simulação:** Aguardar a confirmação de gravação de todos os registros antes de encerrar o modal de importação do Open Finance.
8. **Integração oficial com Open Finance:** Avaliação de agregadores regulamentados pelo Banco Central (como Pluggy, Belvo ou Klavi) para conexão bancária real em ambiente de produção.

---

## 10. Roteiro de apresentação do TCC

1. **Contextualização e Problema:** Apresentar os desafios da organização financeira pessoal e os objetivos do VERBA.
2. **Autenticação e Segurança:** Demonstrar o cadastro/login e explicar o motivo de as contas novas iniciarem zeradas.
3. **Gestão de Movimentações:** Criar, editar e excluir uma receita e uma despesa, evidenciando o recálculo automático e a persistência após atualizar a página.
4. **Análise e Relatórios:** Demonstrar o filtro por mês/ano, a pesquisa, os gráficos interativos e a exportação de um relatório CSV.
5. **Simulação de Open Finance:** Apresentar a jornada de consentimento e a importação de dados fictícios com identificação da instituição.
6. **Arquitetura e Base de Dados:** Explicar a stack tecnológica (React 19, TypeScript, TanStack, PostgreSQL) e o isolamento de dados via Row Level Security (RLS).
7. **Qualidade e Evolução:** Apresentar a cobertura de testes automatizados (Vitest), as limitações atuais e o plano de evolução do sistema.

---

**VERBA — Organização e clareza para suas finanças pessoais.**  
Desenvolvido por **Daniel Barreto de Paula**, **Vinicius** e **João Marcos** — SENAI.