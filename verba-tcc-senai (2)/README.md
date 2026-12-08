# VERBA

## Sistema web de gestão financeira pessoal

**Trabalho de Conclusão de Curso — SENAI · Desenvolvimento de Sistemas**  
**Autor:** Daniel Barreto , Vinicius e João Marcos.
**Aplicação publicada:** [verba-tcc-senai.lovable.app](https://verba-tcc-senai.lovable.app)  
**Documentação atualizada em:** 03/12/2026

O VERBA permite registrar receitas e despesas, acompanhar o saldo e analisar os gastos por categoria e período. O cadastro, o login e o armazenamento das transações usam **Lovable Cloud com PostgreSQL**, com dados separados por usuário.

> **Importante:** o gerenciamento financeiro é real e o **Open Finance usa a Pluggy**, instituição autorizada a operar como iniciadora de pagamentos. A conexão é feita pelo widget oficial da Pluggy, que abre a tela do próprio banco: a senha do usuário nunca passa pelo VERBA. Para a apresentação, o fluxo roda em **modo de testes** (banco de demonstração _Pluggy Bank_), sem consultar contas reais. O sistema **não movimenta dinheiro**.

## Sumário

- [1. Apresentação e objetivos](#1-apresentação-e-objetivos)
- [2. Funcionalidades atuais](#2-funcionalidades-atuais)
- [3. Histórico das melhorias](#3-histórico-das-melhorias)
- [4. Tecnologias e arquitetura](#4-tecnologias-e-arquitetura)
- [5. Modelo de dados](#5-modelo-de-dados)
- [6. Como iniciar no computador](#6-como-iniciar-no-computador)
- [7. Testes e validação](#7-testes-e-validação)
- [8. Segurança e privacidade](#8-segurança-e-privacidade)
- [9. Limitações e próximos passos](#9-limitações-e-próximos-passos)
- [10. Roteiro de apresentação do TCC](#10-roteiro-de-apresentação-do-tcc)

## 1. Apresentação e objetivos

### Problema e justificativa

A falta de organização financeira dificulta o acompanhamento de receitas, despesas e hábitos de consumo. Informações dispersas e registros manuais tornam mais difícil entender para onde o dinheiro está indo.

O projeto propõe um ambiente acessível, em português brasileiro, para centralizar os registros e apresentar indicadores visuais. Foi desenvolvido como TCC para aplicar conhecimentos de desenvolvimento web, banco de dados, autenticação e testes.

### Objetivo geral

Desenvolver uma aplicação web para organizar movimentações financeiras pessoais e facilitar a compreensão de receitas, despesas e saldo.

### Objetivos específicos

- Permitir cadastro e acesso individual com e-mail e senha.
- Salvar, editar e excluir movimentações de forma persistente.
- Separar os dados financeiros de cada usuário.
- Apresentar indicadores e gráficos baseados nas transações registradas.
- Filtrar os dados por mês/ano e exportar relatórios.
- Demonstrar uma jornada de consentimento inspirada no Open Finance.
- Oferecer uma interface adaptada a computadores e celulares.

## 2. Funcionalidades atuais

| Recurso                | Funcionamento                                                                                           |
| ---------------------- | ------------------------------------------------------------------------------------------------------- |
| Cadastro e login       | Nome, e-mail e senha, com autenticação real e opção de sair                                             |
| Conta nova zerada      | Sem movimentações automáticas; saldo, entradas e saídas começam em R$ 0,00                              |
| Persistência           | Transações adicionadas ou excluídas permanecem atualizadas após recarregar e entrar novamente           |
| Painel financeiro      | Saldo registrado, total de entradas e total de saídas                                                   |
| Transações (CRUD)      | Criar, listar, editar (ícone de lápis) e excluir receitas/despesas, com recálculo imediato dos totais   |
| Busca e filtros        | Busca por descrição e seleção de todas, entradas ou saídas                                              |
| Filtro mensal          | Seleção de mês/ano ou “Todos os períodos”, que é a seleção inicial                                      |
| Gráficos               | Distribuição de despesas por categoria e comparação mensal entre entradas e saídas                      |
| Relatório CSV          | Download compatível com Excel no padrão brasileiro e limitado ao período selecionado                    |
| Identificação do banco | Transações importadas mostram a instituição de origem                                                   |
| Open Finance (Pluggy)  | Conexão real pelo widget da Pluggy, com importação automática das movimentações                         |
| Trava anti-duplicação  | Movimentação repetida é ignorada na sincronização; o sistema avisa quantas foram importadas e filtradas |
| Bancos conectados      | Lista as instituições vinculadas, com quantidade de transações e data da última sincronização           |
| Desconexão com limpeza | Remover um banco apaga a conexão e todas as transações importadas daquela instituição                   |
| Perfil e foto          | Foto de perfil privada (JPG, PNG ou WebP até 2 MB), nome editável e iniciais quando não há foto         |
| Edição de dados        | Alteração de nome, e-mail (com confirmação por e-mail) e senha, exigindo a senha atual                  |
| Portabilidade (LGPD)   | Exportação de todos os dados da conta em arquivo `.json`, incluindo foto, transações e bancos           |
| Exclusão de conta      | Apagamento definitivo da conta e dos dados, com confirmação digitando `EXCLUIR`                         |
| Investimentos          | Aba própria com total investido, participação no patrimônio, gráfico de alocação e cadastro/edição/exclusão de ativos |
| Sincronização de ativos | Ao conectar o banco, CDBs, Tesouro, ações, fundos e poupança da Pluggy entram automaticamente, sem duplicar |
| Reserva de emergência  | Meses de custo de vida cobertos pela renda fixa, com meta recomendada de seis meses                     |
| Aparência              | Tema claro/escuro, interface adaptável e favicon personalizado                                          |

### Filtro por período

O período selecionado é aplicado aos cartões, gráficos, tabela e CSV. O saldo mensal representa **entradas menos saídas daquele mês**, não um saldo bancário acumulado. Os períodos disponíveis incluem os meses das transações e os seis meses recentes.

A busca por descrição e o filtro de entradas/saídas afetam a tabela. O CSV exporta **todas as transações do período selecionado**, independentemente desses dois filtros.

### Exportação CSV

O botão **Exportar relatório** gera um arquivo `.csv`, não um arquivo nativo `.xlsx`. O arquivo contém descrição, categoria, data, tipo e valor, com:

- Separador de campos por ponto e vírgula.
- Datas no formato `dd/mm/aaaa` e valores com vírgula decimal.
- Codificação UTF-8 com BOM para preservar os acentos no Excel.
- Movimentações ordenadas da mais recente para a mais antiga.

Sem transações no período, o botão fica desativado. Se o Excel abrir tudo em uma coluna, use **Dados → De Texto/CSV**, escolha UTF-8 e o delimitador ponto e vírgula.

### Open Finance com Pluggy

O botão **Conectar banco** abre uma janela explicativa em três passos (escolher a instituição, autorizar na tela oficial e importar). Ao continuar, a aplicação solicita um **token de conexão** gerado no servidor e carrega o widget oficial da Pluggy a partir do CDN (`https://cdn.pluggy.ai/pluggy-connect/latest/pluggy-connect.js`). A autenticação ocorre na interface da Pluggy ou do banco; o VERBA recebe apenas um identificador de item, nunca as credenciais.

Depois da autorização, a função de sincronização:

1. Busca as movimentações do item conectado.
2. Classifica cada lançamento em uma categoria do VERBA (Alimentação, Transporte, Moradia, Lazer, Educação, Saúde, Salário ou Outros).
3. Aplica a **trava anti-duplicação**: a assinatura `data + descrição + valor` é comparada com as transações já existentes do usuário e com o próprio lote que está chegando. O que já existe é ignorado.
4. Insere apenas as movimentações novas, com a etiqueta da instituição de origem.
5. Registra ou atualiza a instituição em `bank_connections`, com a data da última sincronização.

A tela final informa quantas transações foram importadas e quantas duplicadas foram filtradas. Para demonstração, busque por **Pluggy Bank** e use o usuário `user-ok` com a senha `password-ok`.

### Investimentos e reserva de emergência

A aba **Investimentos** guarda os ativos em uma tabela própria (`investments`), separada das transações: aplicar dinheiro não é tratado como gasto de consumo, então saldo e fluxo de caixa não se misturam com patrimônio. O usuário pode lançar ativos manualmente e, ao conectar um banco, a sincronização também consulta o endpoint `/investments` da Pluggy (todas as páginas). Cada ativo importado recebe a classe correspondente (Renda Fixa / CDB, Tesouro Direto, Ações / FIIs, Fundos, Fundos de Renda Fixa, Poupança, Cripto, Previdência ou Outros) e o valor líquido atual; ao sincronizar de novo, o mesmo ativo é **atualizado** pelo seu identificador externo, sem duplicar. Se o banco não disponibilizar investimentos, as transações são importadas normalmente e a tela avisa.

**Reserva de emergência:** soma os ativos de Renda Fixa / CDB, Tesouro Direto, Fundos de Renda Fixa e Poupança e divide pela média mensal de despesas dos últimos seis meses civis (meses sem gastos contam como zero). O resultado mostra quantos meses de custo de vida a reserva cobre e um termômetro com status **Atenção** (menos de 3 meses), **Em construção** (3 a 6) ou **Meta alcançada** (6 ou mais). Ações e fundos genéricos não entram, por terem maior oscilação.

### Bancos conectados

Quando existe ao menos uma instituição vinculada, o painel mostra a seção **Bancos conectados**, com o nome, a quantidade de transações daquela origem e a data da última sincronização. O botão **Desconectar** abre um diálogo de confirmação e, ao confirmar:

- apaga as transações cuja origem é aquele banco;
- remove o registro da conexão;
- atualiza a tela imediatamente.

A regra é deliberada: desconectar significa também limpar o histórico importado. Transações registradas manualmente não são afetadas.

### Perfil, privacidade e LGPD

O círculo com as iniciais (ou a foto) no topo do painel abre a janela **Meu perfil**, dividida em três abas:

- **Perfil:** foto de perfil e nome. A foto aceita JPG, PNG ou WebP até 2 MB, é enviada para um armazenamento **privado** em uma pasta do próprio usuário e só aparece para ele. A troca apaga a foto anterior.
- **Segurança:** alteração de e-mail e de senha. A troca de e-mail exige confirmação pelos links enviados aos dois endereços; a troca de senha exige a senha atual e a confirmação da nova.
- **Privacidade:** exportação e exclusão da conta.

**Portabilidade.** O botão de exportação gera um `.json` com cadastro, foto, todas as transações e os bancos conectados, com a data e hora da geração.

**Direito ao apagamento.** A exclusão exige digitar `EXCLUIR` em um diálogo de confirmação. Ao confirmar, o sistema remove as fotos privadas, apaga a conta de autenticação e, em cascata, perfil, transações e conexões bancárias, encerrando a sessão e voltando ao início.

Regras e proteções:

- A identidade excluída vem **somente da sessão verificada**, nunca de um dado informado pelo navegador.
- A sessão é revalidada no serviço de autenticação antes de exportar ou excluir, então uma conta já removida não consegue repetir a operação.
- Nenhum recurso do VERBA exibe ou exporta senhas: elas ficam como hash no serviço de autenticação.

## 3. Histórico das melhorias

1. **Versão inicial:** interface de acesso demonstrativo, painel, oito movimentações de exemplo, gráficos, busca, inclusão/exclusão e temas.
2. **Open Finance simulado:** jornada de escolha de banco e consentimento, com importação de movimentos de demonstração.
3. **Lovable Cloud:** substituição do acesso demonstrativo por cadastro/login reais e persistência individual das transações.
4. **Contas novas zeradas:** retirada da inserção automática de exemplos no cadastro e dos valores fictícios dos indicadores históricos.
5. **Relatórios:** exportação CSV com formatação brasileira.
6. **Identidade e origem:** favicon personalizado e etiqueta do banco nas transações importadas.
7. **Filtro mensal:** cartões, gráficos, tabela e exportação sincronizados com o mesmo mês/ano.
8. **Recuperação de senha:** link “Esqueceu a senha?” com envio de e-mail e página para criar nova senha.
9. **Edição de transações (CRUD completo):** botão de lápis em cada movimentação abre o formulário preenchido para alterar valor, descrição, tipo, categoria ou data.
10. **Documentação:** atualização deste README com o estado atual, limites do sistema e instalação local.
11. **Open Finance real:** integração com a Pluggy por widget oficial, com token gerado no servidor e importação automática.
12. **Trava anti-duplicação:** sincronização compara data, descrição e valor e importa apenas movimentações novas.
13. **Painel de bancos conectados:** listagem das instituições vinculadas e desconexão com limpeza das transações daquela origem.
14. **Responsividade mobile:** painel reorganizado para telas pequenas, com botões de ícone e tabela em formato de cartões.
15. **Perfil e conformidade LGPD:** foto privada, edição de nome/e-mail/senha, exportação completa em `.json` e exclusão definitiva da conta com confirmação.
16. **Aba Investimentos:** tabela própria com isolamento por usuário, alocação por classe e participação no patrimônio.
17. **Investimentos via Open Finance:** importação automática dos ativos da Pluggy, com atualização sem duplicatas.
18. **Reserva de emergência:** cobertura em meses com base na média de despesas dos últimos seis meses e meta de seis meses.

Os exemplos utilizados na versão inicial e nos testes não são inseridos automaticamente em novas contas.

## 4. Tecnologias e arquitetura

| Tecnologia                          | Finalidade                                         |
| ----------------------------------- | -------------------------------------------------- |
| TypeScript                          | Tipagem e desenvolvimento da aplicação             |
| React 19                            | Interface e estado compartilhado                   |
| TanStack Start v1 / TanStack Router | Estrutura da aplicação e navegação                 |
| Vite                                | Servidor de desenvolvimento e geração da aplicação |
| Tailwind CSS v4                     | Estilos e temas                                    |
| shadcn/ui / Radix UI                | Botões, formulários, seletores e janelas           |
| Recharts                            | Gráficos financeiros                               |
| Lucide React / Sonner               | Ícones e notificações                              |
| Lovable Cloud / PostgreSQL          | Autenticação e armazenamento em nuvem              |
| Row Level Security (RLS)            | Restrição de acesso aos registros por usuário      |
| Vitest / Testing Library            | Testes automatizados                               |

```text
Navegador: React + interface + gráficos
    |
    +-- Estado compartilhado: sessão, transações e bancos conectados
    +-- Modelo financeiro: totais, categorias e períodos
    +-- Trava anti-duplicação e mapeamento de categorias
    +-- Exportação CSV
    |
    +-- Widget oficial da Pluggy (CDN) -> tela do banco
    |
    v
Funções de servidor: token de conexão e sincronização
    |
    v
Lovable Cloud: autenticação e acesso aos dados
    |
    v
PostgreSQL + políticas de acesso por usuário (RLS)
    +-- profiles
    +-- transactions
    +-- bank_connections
```

### Organização do código

```text
src/
  routes/
    __root.tsx                  # Estrutura compartilhada da aplicação
    index.tsx                   # Cadastro, login e recuperação de senha
    reset-password.tsx          # Definir nova senha pelo link do e-mail
    dashboard.tsx               # Painel financeiro
  features/finance/
    provider.tsx                # Sessão, transações e bancos conectados
    model.ts                    # Cálculos e filtro por período
    charts.tsx                  # Gráficos
    transaction-modal.tsx       # Formulário de movimentações
    open-finance-modal.tsx      # Jornada de conexão com a Pluggy
    profile-modal.tsx           # Janelas de perfil, segurança e privacidade
    profile-rules.ts            # Validação de nome, foto e confirmação de exclusão
    dedupe.ts                   # Trava anti-duplicação por data, descrição e valor
    investments.ts              # Cálculos de investimentos, classes de ativos e reserva
    investments-panel.tsx       # Aba Investimentos
    pluggy-map.ts               # Categorias da Pluggy para categorias do VERBA
    export.ts                   # Geração e download do CSV
    *.test.ts                   # Testes de finanças, duplicação e exportação
  lib/
    pluggy.server.ts            # Comunicação com a API da Pluggy (chaves no servidor)
    pluggy.functions.ts         # Token de conexão e sincronização de transações e investimentos
    profile.functions.ts        # Exportação dos dados e exclusão da própria conta
  integrations/                # Integração gerenciada com Lovable Cloud
  components/ui/               # Elementos reutilizáveis da interface
  test/                        # Configuração e teste de navegação
  styles.css                   # Estilos e cores dos temas
public/
  favicon.ico
```

## 5. Modelo de dados

As tabelas da aplicação ficam no esquema `public`. As credenciais de acesso são gerenciadas pelo serviço de autenticação, não pela tabela de perfis.

| Tabela             | Campos principais                                                                                 | Finalidade                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `profiles`         | `id`, `name`, `avatar_path`, `created_at`                                                         | Perfil, nome e foto do usuário                                    |
| `transactions`     | `id`, `user_id`, `description`, `category`, `date`, `amount`, `type`, `source_bank`, `created_at` | Movimentações financeiras                                         |
| `bank_connections` | `id`, `user_id`, `bank`, `balance`, `connected_at`, `last_sync`                                   | Instituições vinculadas ao usuário e data da última sincronização |
| `investments`      | `id`, `user_id`, `name`, `asset_class`, `institution`, `amount`, `date`, `external_id`            | Ativos do usuário; `external_id` identifica os importados da Pluggy |

Em `transactions`, `type` distingue `income` (entrada) de `expense` (saída). O campo `source_bank` é opcional e identifica a instituição de origem; é ele que permite limpar apenas as movimentações de um banco ao desconectá-lo. Novos cadastros criam o perfil sem gerar transações.

A gravação em `bank_connections` é feita pela função de sincronização: se a instituição já existir para o usuário, o campo `last_sync` é atualizado; caso contrário, um novo registro é inserido. As tabelas usam Row Level Security, de modo que cada usuário lê e escreve somente os próprios registros.

As fotos ficam em um armazenamento **privado** (`profile-photos`), em uma pasta com o identificador do usuário, e o caminho é guardado em `profiles.avatar_path`. O arquivo nunca é público: a imagem é exibida por um endereço temporário válido apenas para o dono.

## 6. Como iniciar no computador

### 6.1. Pré-requisitos

- **Node.js 22 LTS**, versão 22.12 ou superior, com npm, disponível em [nodejs.org](https://nodejs.org/).
- **Git**, disponível em [git-scm.com](https://git-scm.com/), se for clonar o repositório.
- Um editor, como o Visual Studio Code, e um navegador atualizado.
- Internet e configuração válida do Lovable Cloud. O banco continua em nuvem; não é necessário instalar PostgreSQL, MySQL ou SQLite no computador.
- Opcionalmente, **Bun**, disponível em [bun.sh](https://bun.sh/), para usar o arquivo `bun.lock` do projeto.

No terminal, confira a instalação:

```bash
node --version
npm --version
git --version
```

### 6.2. Obter o código

Se o repositório pessoal já contiver esta versão atualizada:

```bash
git clone https://github.com/DaniBarreto-dev/VERBA.git
cd VERBA
```

**Alternativa por ZIP:** extraia o código baixado do Lovable, abra a pasta no editor e selecione **Terminal → Novo Terminal**. O terminal deve estar na pasta que contém `package.json`.

> Atualizar o projeto no Lovable não garante que um repositório pessoal não conectado receba a mesma versão. Confira se o código baixado ou clonado inclui as últimas alterações.

### 6.3. Configurar o ambiente

O cliente utiliza estas variáveis de ambiente:

| Variável                        | Conteúdo necessário                     |
| ------------------------------- | --------------------------------------- |
| `VITE_SUPABASE_URL`             | Endereço do serviço de dados do projeto |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Chave pública/publicável do projeto     |

Os nomes acima são identificadores usados pelo código da integração com **Lovable Cloud**. Se o download já incluir o `.env` configurado, preserve-o localmente. Caso contrário, obtenha a configuração do seu próprio projeto no Lovable e crie um arquivo `.env.local` na mesma pasta de `package.json`, no formato `NOME_DA_VARIAVEL=valor`, uma variável por linha.

Não use valores inventados, não coloque chaves privadas em variáveis `VITE_*` e não publique arquivos locais de ambiente contendo credenciais. Reinicie o comando de desenvolvimento depois de alterar essas variáveis. Não é necessário editar os arquivos gerados da integração.

**Atenção:** usar a configuração do projeto atual faz o programa local acessar o **mesmo banco em nuvem da aplicação publicada**. Uma exclusão local também exclui o registro desse banco. Para testes, use uma conta dedicada e dados não sensíveis.

Um banco independente exige criar e configurar outro ambiente, incluindo tabelas e políticas de acesso. Instalar as dependências sozinho não cria um banco novo.

### 6.4. Instalar as dependências

Escolha **uma** das opções e use o mesmo gerenciador nos próximos passos.

Com Bun, aproveitando o arquivo de versões do projeto:

```bash
bun install
```

Ou com npm:

```bash
npm install
```

### 6.5. Iniciar a aplicação

Com npm:

```bash
npm run dev -- --port 8080
```

Ou com Bun:

```bash
bun run dev --port 8080
```

Abra **http://localhost:8080**. Se essa porta estiver ocupada, confira o endereço exibido no terminal ou escolha outra porta. Mantenha o terminal aberto enquanto usa a aplicação; para encerrar, pressione **Ctrl + C**.

Crie uma conta ou entre com uma conta existente. O painel de um novo usuário deve começar zerado. Adicione uma receita e uma despesa para observar os indicadores.

### 6.6. Executar testes e outros comandos

```bash
npm run test -- --maxWorkers=2
npm run lint
```

Equivalente para testes com Bun:

```bash
bun run test --maxWorkers=2
```

Use `bun run test`, não `bun test`: o projeto usa o **Vitest**, configurado pelo script de testes.

Para gerar uma versão de produção no seu computador:

```bash
npm run build
```

Esse comando gera a aplicação; não publica automaticamente na internet. A publicação atual é feita pelo Lovable, e não apenas enviando arquivos para o GitHub.

### 6.7. Problemas frequentes

| Problema                           | O que conferir                                                       |
| ---------------------------------- | -------------------------------------------------------------------- |
| `node` ou `npm` não reconhecido    | Instale Node.js e abra um novo terminal                              |
| `package.json` não encontrado      | Entre na pasta correta do projeto antes de executar os comandos      |
| Erro de versão na instalação       | Use Node.js 22.12 ou superior na linha 22 LTS                        |
| Falha na conexão ou no login       | Confira internet, variáveis de ambiente e credenciais de acesso      |
| Porta ocupada                      | Troque `8080` por uma porta livre e use o endereço informado         |
| Conta sem movimentações            | É o comportamento esperado para um cadastro novo                     |
| CSV com campos em uma única coluna | Importe no Excel com delimitador ponto e vírgula e codificação UTF-8 |

## 7. Testes e validação

Os testes automatizados existentes cobrem cálculos de saldo/entradas/saídas, contas vazias, agregações por categoria e mês, filtro por período, **trava anti-duplicação** (assinatura por data, descrição e valor), mapeamento de categorias da Pluggy, **regras de perfil** (nome, tipo e tamanho da foto e confirmação `EXCLUIR`), geração de movimentos, formatação do CSV, navegação básica, **cálculos de investimentos** (total, alocação, participação), classificação dos ativos da Pluggy, paginação da API de investimentos e **reserva de emergência** — 42 testes aprovados.

### Checklist manual de aceitação

1. Cadastrar um usuário e confirmar painel sem movimentações e saldo zero.
2. Entrar, sair e tentar abrir o painel sem sessão.
3. Adicionar uma entrada de R$ 1.000,00 e uma saída de R$ 200,00: o saldo deve ser R$ 800,00.
4. Recarregar e verificar que os registros continuam salvos.
5. Excluir a saída e recarregar: o saldo deve ficar em R$ 1.000,00.
6. Registrar movimentos em meses diferentes e conferir cartões, gráficos e tabela em cada seleção.
7. Exportar o período e comparar o CSV com as movimentações daquele mês.
8. Buscar uma descrição e alternar entre entradas e saídas.
9. Usar duas contas e verificar que uma não acessa os registros da outra, inclusive em tentativas de acesso direto aos dados.
10. Conectar o **Pluggy Bank** e conferir a importação com a etiqueta de origem.
11. Conectar o mesmo banco outra vez: as movimentações repetidas devem aparecer como **ignoradas**, sem duplicar o extrato.
12. Desconectar um banco no painel e confirmar que as transações daquela origem sumiram, mantendo as registradas manualmente.
13. Usar “Esqueceu a senha?”, receber o e-mail e definir uma nova senha na página de redefinição.
14. Abrir **Meu perfil**, enviar uma foto, trocar o nome e conferir o reflexo no topo do painel.
15. Exportar os dados em `.json` e conferir cadastro, transações, bancos e foto no arquivo.
16. Tentar excluir a conta sem digitar `EXCLUIR` (o botão deve ficar bloqueado) e depois concluir a exclusão com uma conta de teste.
17. Abrir **Investimentos**, lançar um CDB de R$ 1.250,00 e conferir total, gráfico e reserva; editar e excluir.
18. Reconectar um banco com investimentos e conferir que os ativos aparecem e não duplicam na segunda sincronização.
19. Conferir a interface em celular e computador, nos dois temas.

Registre em uma planilha: identificador do caso, pré-condições, passos, resultado esperado, resultado obtido, data, responsável e evidência. A aprovação dos testes unitários **não substitui** testes de autenticação, isolamento de dados e uso com contas reais. A validação completa de um cadastro novo permanece pendente de autorização para uma conta de teste.

## 8. Segurança e privacidade

- O acesso aos dados depende da sessão do usuário e das políticas RLS configuradas no banco.
- A senha é gerenciada pelo serviço de autenticação; não aparece no perfil, na tabela de transações ou no CSV.
- O sistema não oferece visualização ou exportação de senhas de usuários.
- As fotos de perfil ficam em armazenamento privado, em pasta própria do usuário, e são exibidas por endereço temporário.
- A exportação e a exclusão da conta revalidam a sessão no serviço de autenticação e atuam apenas sobre a conta da própria sessão.
- Chaves privadas e tokens de acesso não devem ser incluídos no código, em relatórios ou em capturas de tela.
- Os dados financeiros devem ser tratados como informações sensíveis para fins de cuidado operacional e privacidade.

A existência de autenticação e RLS não equivale a uma certificação de segurança ou conformidade jurídica. Uma evolução comercial exige revisão de segurança, política de privacidade, termos de uso, retenção de dados, atendimento aos direitos dos titulares e avaliação adequada à **LGPD (Lei nº 13.709/2018)**.

## 9. Limitações e próximos passos

Esta é uma aplicação acadêmica com recursos reais de gestão financeira, não uma plataforma bancária ou uma solução comercial auditada. Ainda não estão implementados:

- Conexão com contas bancárias reais em produção: o fluxo usa o **modo de testes** da Pluggy.
- Orçamentos por categoria, metas e transações recorrentes.
- Importação de extratos OFX/CSV e exportação nativa XLSX/PDF.
- Painel administrativo seguro, sem acesso a senhas.
- Reaviso de sincronização automática e histórico de consentimentos (LGPD).
- Revisão abrangente de segurança, acessibilidade e obrigações de privacidade.

**Prioridades sugeridas:** validar o fluxo completo com a Pluggy em produção; adicionar orçamentos por categoria e metas; avaliar importação de extratos OFX/CSV; depois pensar em painel administrativo e exclusão de conta. Uma integração real em produção dependerá de fornecedor, custos e requisitos técnicos, contratuais e regulatórios.

O filtro mensal, a exportação CSV, a recuperação de senha, a edição de transações, a trava anti-duplicação, o painel de bancos conectados e a área de perfil com portabilidade e exclusão da conta, a aba de investimentos sincronizada e a reserva de emergência **já estão implementados** e não fazem parte das pendências.

## 10. Roteiro de apresentação do TCC

1. **Contexto:** apresentar a dificuldade de organização financeira e os objetivos do VERBA.
2. **Acesso:** mostrar cadastro/login e explicar por que uma conta nova começa zerada.
3. **Registros:** cadastrar uma receita e uma despesa, observar os totais e recarregar para demonstrar persistência.
4. **Análise:** apresentar categorias, gráficos, busca e filtro mensal.
5. **Relatório:** exportar um mês e abrir o CSV no Excel.
6. **Open Finance:** conectar o Pluggy Bank pelo widget, mostrar a importação e explicar que a senha do banco nunca passa pelo VERBA.
7. **Trava e gestão:** sincronizar o mesmo banco de novo para mostrar as duplicadas ignoradas e, em seguida, desconectar o banco explicando a limpeza das transações daquela origem.
8. **Segurança:** mostrar o link “Esqueceu a senha?” e explicar o isolamento por usuário.
9. **Perfil e LGPD:** abrir **Meu perfil**, mostrar a foto privada, a exportação em `.json` e o diálogo de exclusão com `EXCLUIR`, explicando que nenhuma senha é exibida ou exportada.
10. **Tecnologia:** explicar interface React, modelo de cálculos e banco PostgreSQL em nuvem com acesso individual.
11. **Validação:** apresentar os casos de teste, resultados e evidências realmente obtidas.
12. **Encerramento:** destacar as melhorias, limitações atuais e próximos passos.

Use contas dedicadas para a apresentação e evite expor e-mails, credenciais ou informações financeiras pessoais. Esta documentação apoia a apresentação técnica; o relatório acadêmico final deve seguir as exigências de formatação e conteúdo do SENAI.

---

**VERBA — Organização e clareza para suas finanças pessoais.**  
Desenvolvido por **Daniel Barreto de Paula**, **Vinicius** e**João Marcos**.
