# Assinatura Sob Controle

Aplicação web para pequenos negócios (e consultores que os auditam) descobrirem, organizarem e reduzirem gastos recorrentes: softwares, ferramentas, serviços, seguros e contratos. O diferencial não é só listar: cada assinatura recebe uma **decisão** (manter, revisar, cancelar), e o sistema calcula a **economia potencial** e gera um **relatório de auditoria**.

> Status: MVP em desenvolvimento, rodando localmente. Interface em português do Brasil.

## Funcionalidades

- Cadastro e login (e-mail e senha) e **autenticador em duas etapas (TOTP)**.
- Até **5 empresas por usuário**, com ficha (CNPJ, setor, contato) e opção de arquivar.
- Até **500 assinaturas por empresa**: categoria, valor, moeda (BRL, USD, EUR), ciclo, renovação, forma de pagamento (texto livre, nunca número de cartão), responsável, último uso, decisão, status (ativa, cancelada, arquivada), prazo para cancelar, fidelidade, multa e revisão.
- Lista com busca, filtros e ordenação.
- Painel com custo mensal e anual, 5 maiores gastos, gasto por categoria, renovações próximas, economia potencial e economia já realizada. Blocos podem ser escondidos em **Personalizar**.
- Alertas dentro do app e exportação de calendário (.ics) com lembretes.
- Relatório de auditoria imprimível (PDF pelo navegador) e exportação CSV.
- Importação por CSV (modelo para baixar), por **extrato bancário (OFX ou CSV)** e por **relatório de uso** das ferramentas. Os arquivos são lidos só no navegador.
- Histórico de preço, cancelamento com data gravada pelo servidor e sem exclusão de assinaturas.

Valores em moeda diferente de BRL aparecem à parte e não entram nos totais (não há conversão).

## Tecnologias

Vite, React, TypeScript, React Router e Supabase (autenticação e banco). CSS simples, sem bibliotecas de interface. Não há servidor próprio nem serviço pago.

## Como rodar

Requisitos: Node.js (testado com a versão 26) e um projeto Supabase.

```bash
npm install
npm run dev
```

No Windows, se o PowerShell bloquear scripts, use `npm.cmd`. Para conferir tipos e build: `npm run checar` e `npm run build`.

### Variáveis de ambiente

Copie `.env.example` para `.env` e preencha:

```
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

Use apenas a **Publishable key** (`sb_publishable_...`). **Nunca** use a Secret key nem a `service_role` no app, e nunca publique o `.env`.

## Banco de dados (Supabase)

Tudo fica no schema próprio **`assinaturas`**, sem alterar `public`, `auth` ou tabelas de outros apps. Rode no SQL Editor, **nesta ordem**, um arquivo inteiro por vez (todos podem ser repetidos):

| Arquivo | Para que serve |
|---|---|
| `supabase/00_verificacao.sql` | Consultas somente leitura antes de criar |
| `supabase/01_schema.sql` | Tabelas, RLS, limites, funções e gatilhos |
| `supabase/02_conferencia.sql` | Confere RLS ativo e nenhuma permissão para `anon` |
| `supabase/03_empresa.sql` | Ficha da empresa |
| `supabase/04_seguranca.sql` | Exige o código do autenticador de quem o ativou |
| `supabase/05_verificacao_espaco.sql` | Somente leitura: espaço usado e permissões |
| `supabase/06_bloco_a.sql` | Campos novos, histórico de preço, datas do servidor, sem DELETE |

Depois, em **Project Settings → Data API**, adicione `assinaturas` aos *Exposed schemas* sem remover os existentes.

## Estrutura

```
src/
  App.tsx          login, sessão, menu e rotas
  Assinaturas.tsx  lista e formulário
  Painel.tsx       painel e relatório
  Empresa.tsx      ficha da empresa e alertas
  Importar.tsx     importação por CSV
  Descobrir.tsx    extrato e relatório de uso
  Seguranca.tsx    autenticador e sessões
  lib.ts           cliente Supabase, tipos, cálculos, CSV e .ics
  styles.css
supabase/          scripts SQL (ver tabela acima)
```

## Segurança

- Row Level Security em todas as tabelas, com políticas para o próprio usuário.
- `anon` não tem nenhuma permissão. Só `authenticated`.
- Chaves estrangeiras compostas (id e usuário) impedem ligar dados de usuários diferentes.
- Validações no banco: valores não negativos, listas fechadas e limites de tamanho e de quantidade.
- Usuários não apagam registros e só gravam as colunas permitidas. Datas do servidor e histórico de preço não podem ser alterados pelo app.
- O app nunca guarda número de cartão, senhas ou dados bancários.

## Limitações conhecidas

- O banco pode ser **compartilhado** com outros apps: o login é comum a todos. Há pausa de projetos gratuitos por inatividade e não há backup automático.
- O SQL do Bloco A ainda precisa dos testes de adulteração (tentar apagar e alterar datas pela API) e da exclusão de conta em cascata.
- O detector de extrato só reconhece cobranças **mensais** e sugere, não decide.
- Imutabilidade dificulta alteração por usuários, mas **não impede** quem tem a Secret key ou acesso ao SQL do projeto.

## Próximos passos

1. Log de auditoria com corrente de hashes.
2. Relatório congelado com código de verificação.
3. Vários usuários por empresa.
4. Projeto Supabase próprio, publicação e link de leitura para o cliente.

## Antes de usar com clientes reais

Política de privacidade, termos de uso, projeto Supabase próprio e backup. O relatório não é assinatura digital e não tem validade jurídica própria.
