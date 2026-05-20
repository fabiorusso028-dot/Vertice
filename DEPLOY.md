# Deploy Vértice (Vercel + Supabase)

## Ordem recomendada (primeira vez)

1. **Supabase** — migracoes **001 → 013** aplicadas ([`supabase/MIGRATIONS.md`](supabase/MIGRATIONS.md)).
2. **Git** — codigo no GitHub/GitLab/Bitbucket (Vercel importa a partir do remoto).
3. **Vercel** — criar projeto, definir **todas** as envs obrigatorias (secao 3), depois **Deploy**.
4. **Apos o primeiro deploy** — copiar URL `*.vercel.app`, atualizar `NEXT_PUBLIC_SITE_URL` na Vercel e **Redeploy**.
5. **Supabase Auth** — `Site URL` + `Redirect URLs` com o **mesmo** dominio de producao (secao 1).
6. **Smoke test** — secao 5 + [`docs/MANUAL_VALIDATION.md`](docs/MANUAL_VALIDATION.md).

**Primeiro deploy sem URL final:** pode usar um placeholder em `NEXT_PUBLIC_SITE_URL` (ex. `https://placeholder.vercel.app`) so para o build passar, mas login e redirects **só ficam corretos** apos o passo 4–5.

**Webhooks:** o `POST` sai do **servidor** Vercel (`/api/webhooks/dispatch`). O destino (ERP, n8n, etc.) precisa de URL **HTTPS publica** acessivel a partir da internet — `localhost` no URL do webhook nao recebe trafego de producao.

**Preview deployments (Vercel):** cada PR gera um URL diferente. Se usar o **mesmo** projeto Supabase, adicione cada URL de preview em **Redirect URLs** ou use apenas **Production** para testes com auth completo.

## Pré-requisitos

1. Projeto Supabase com migracoes **001 → 013** aplicadas ([`supabase/MIGRATIONS.md`](supabase/MIGRATIONS.md)).
2. Repositorio Git (GitHub, GitLab ou Bitbucket) — o codigo tem de estar no remoto (`git push`). Se `git` nao for reconhecido no Windows, ver [`docs/GIT_WINDOWS.md`](docs/GIT_WINDOWS.md).
3. Conta [Vercel](https://vercel.com).

## 1. Supabase — URLs de autenticacao
No dashboard Supabase: **Authentication → URL Configuration**

| Campo | Valor (exemplo) |
|-------|-----------------|
| **Site URL** | `https://seu-projeto.vercel.app` |
| **Redirect URLs** | `https://seu-projeto.vercel.app/**` |

Inclua tambem `http://localhost:3001/**` se continuar a desenvolver localmente.

## 2. Vercel — importar projeto

1. [vercel.com/new](https://vercel.com/new) → Import Git Repository.
2. Selecione o repo do Vertice.
3. **Framework Preset:** Next.js (detecao automatica).
4. **Root Directory:** pasta do projeto (ex. `vertice` se o repo tiver monorepo).
5. **Build Command:** `npm run build` (default).
6. **Output:** gestionado pelo Next.js (default).

Nao e necessario `vercel.json` para um Next.js standard.

## 3. Variaveis de ambiente (Vercel)

Em **Project → Settings → Environment Variables**, para **Production** (e Preview se quiser):

| Variavel | Obrigatoria | Notas |
|----------|-------------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | Sim | Settings → API no Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sim | Chave `anon` publica |
| `NEXT_PUBLIC_SITE_URL` | Sim | URL canonica da app, ex. `https://seu-projeto.vercel.app` (sem barra final) |
| `SUPABASE_SERVICE_ROLE_KEY` | Opcional | Apenas se usar rotas server com service role |
| `OPENAI_API_KEY` | Opcional | Assistente proposta / previsao |
| `OPENAI_MODEL` | Opcional | Ex. `gpt-4o-mini` |

**Nao definir em producao:**

- `SUPABASE_INSECURE_SSL` — apenas desenvolvimento em rede corporativa.

## 4. Deploy

1. Guarde as variaveis e faça **Deploy**.
2. Apos o primeiro deploy, copie o dominio `*.vercel.app`.
3. Atualize `NEXT_PUBLIC_SITE_URL` para esse dominio e **Redeploy**.
4. Atualize **Site URL** e **Redirect URLs** no Supabase com o mesmo dominio.

## 5. Verificacao pos-deploy

- [ ] `/login` — login e registo
- [ ] Dashboard — KPIs e pipeline
- [ ] Criar orcamento, proposta, imprimir
- [ ] Link publico `/p/[token]` (migracao 007)
- [ ] Trocar empresa / convites (008, 009, 011)
- [ ] Integracoes API + webhooks + historico (010, 012, 013)
- [ ] Publicar versao → webhook + linha em Historico de envios

## 6. Dominio proprio (opcional)

Vercel → **Domains** → adicionar `app.suaempresa.pt`.

Depois:

1. `NEXT_PUBLIC_SITE_URL=https://app.suaempresa.pt`
2. Supabase redirect URLs com o novo dominio
3. Redeploy

## 7. CI local (GitHub Actions)

O workflow `.github/workflows/ci.yml` corre `npm run build` em cada push/PR.

## Problemas comuns

| Sintoma | Solucao |
|---------|--------|
| Login redireciona para localhost | `NEXT_PUBLIC_SITE_URL` errado ou Supabase Site URL desatualizado |
| Tabelas em falta | Correr migracoes SQL em falta no Supabase |
| 500 no dashboard | Ver logs Vercel; confirmar envs Supabase |
| Webhook nunca recebe POST | URL do destino HTTPS; firewall; ver `webhook_events` (admin) e logs Vercel na rota `dispatch` |
## Producao local (smoke test)

```powershell
npm run build
$env:NEXT_PUBLIC_SITE_URL="http://localhost:3000"
npm run start
```

`npm run start` usa a porta **3000** por defeito (diferente do dev em 3001).
