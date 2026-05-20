# Vértice

Plataforma SaaS multi-tenant de orçamentação e propostas comerciais.

**Stack:** Next.js 15 · TypeScript · Tailwind CSS · Supabase · shadcn/ui

## Funcionalidades

| Fase | Inclui |
|------|--------|
| **1** | Auth, catalogo atividades/materiais, definicoes da org, RLS |
| **2** | Orcamentos, editor, proposta comercial, impressao, assistente texto |
| **3** | Modelos, workflow/versoes, audit log, dashboard pipeline |
| **4** | Portal cliente `/p/[token]`, multi-empresa, previsao custos, API REST + webhooks |

## Configuracao rapida

### 1. Dependencias

```bash
cd vertice
npm install
```

### 2. Variaveis de ambiente

Copie `.env.example` para `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
NEXT_PUBLIC_SITE_URL=http://localhost:3001
```

Em **Authentication → URL Configuration**, adicione `http://localhost:3001/**` como redirect permitido.

### 3. Migracoes Supabase

Execute **por ordem** no SQL Editor — lista completa em [`supabase/MIGRATIONS.md`](supabase/MIGRATIONS.md):

`001` → … → `011` → `012` (ver [`supabase/MIGRATIONS.md`](supabase/MIGRATIONS.md))

Minimo para orcamentos: ate `004`. Fase 4 completa: ate `010` (incluir `009` sempre apos `008`). Seguranca API: `012`.

### 4. Desenvolvimento

```bash
npm run dev
```

Abra [http://localhost:3001](http://localhost:3001) (porta fixa no `package.json`).

Cache corrompido: `npm run dev:clean`.

## Rede corporativa / SSL

Em proxies ou inspecao SSL, o Node pode falhar ao ligar ao Supabase enquanto o browser funciona.

**Desenvolvimento (rapido):** em `.env.local`:

```env
SUPABASE_INSECURE_SSL=true
```

Reinicie `npm run dev`.

**Recomendado:** certificado raiz da empresa via `NODE_EXTRA_CA_CERTS` (ver comentarios em `.env.example`).

**Leituras no browser:** listas, editor, proposta, PDF interno e definicoes da org carregam dados via cliente Supabase para contornar falhas SSL no servidor.

## Estrutura do projeto

```
app/
  (auth)/              login, registo, recuperacao
  (dashboard)/         dashboard, orcamentos, bases, definicoes, integracoes
  p/[token]/           portal publico da proposta
  api/v1/              REST (chave API)
actions/               Server Actions
lib/
  engines/             calculo (sem I/O)
  estimates/           carregamento cliente de orcamentos
  supabase/            clientes + parse de erros DB
components/
  estimate/            editor, workflow, previsao
  proposal/            proposta, partilha, portal
  settings/            org, chaves API, webhooks
supabase/migrations/   SQL numerado 001-012
```

## Motor de calculo (`lib/engines`)

Funcoes puras, sem I/O. Valores monetarios com `decimal.js` (arredondamento 2 casas, meio para cima).

**Margem (MVP):** markup sobre custo **depois** de overhead —  
`final = direct × (1 + overhead%) × (1 + margin%)`.  
Nao e margem sobre receita; confirmar com negocio se precisarem da formula alternativa.

## Integracoes (Fase 4)

- **UI:** Definicoes → [Integracoes](/settings/integrations)
- **REST:** `GET /api/v1/estimates` com header `Authorization: Bearer vtc_...`
- **Webhooks:** evento `estimate.published` ao publicar versao (log em `webhook_events` com migracao 013)
- **Migracoes:** `010`, `012` (chaves so admin), `013` (historico webhooks)

## Multi-empresa

- Selector na sidebar; criar empresa em **Empresas** (`/admin/organizations`)
- Migracoes: `008_multi_org.sql` + `009_multi_org_fix.sql`

## Opcional

- `OPENAI_API_KEY` — assistente de texto na proposta e analise no painel Previsao
- `SUPABASE_SERVICE_ROLE_KEY` — operacoes server-only avancadas

## Deploy (Vercel)

Guia completo: [`DEPLOY.md`](DEPLOY.md) — envs, Supabase redirects, dominio proprio.

Variavel critica em producao:

```env
NEXT_PUBLIC_SITE_URL=https://seu-projeto.vercel.app
```

## Testes e CI

```bash
npm test        # vitest (engines, validacao, parse DB)
npm run build   # build de producao
```

GitHub Actions: `.github/workflows/ci.yml`

## Checkpoint de sessao

Estado para retomar trabalho: [`SESSION_CHECKPOINT.md`](SESSION_CHECKPOINT.md) (atualizado em cada pausa de sessao).

## Revisao tecnica

- Implementacao vs especificacao: [`IMPLEMENTATION_REVIEW.md`](IMPLEMENTATION_REVIEW.md)
- Revisao externa (triage + plano): [`docs/EXTERNAL_REVIEW_TRIAGE.md`](docs/EXTERNAL_REVIEW_TRIAGE.md)
- ADR dados: [`docs/ADR-001-data-access.md`](docs/ADR-001-data-access.md)
- **Validacao manual (checklist):** [`docs/MANUAL_VALIDATION.md`](docs/MANUAL_VALIDATION.md)
- **Roadmap v1 / v2:** [`ROADMAP.md`](ROADMAP.md)
