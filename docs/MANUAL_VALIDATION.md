# Validacao manual — Vértice

Checklist para validar no browser / Supabase apos alteracoes.  
**Nao substitui** `npm test` e `npm run build` (correr antes de deploy).

---

## Comandos automaticos (recomendado antes de deploy)

```powershell
cd vertice
npm test
npm run build
```

---

## 1. Autenticacao e sessao

| # | Passo | Esperado |
|---|--------|----------|
| 1.1 | Abrir `/login` sem sessao | Pagina de login |
| 1.2 | Login com utilizador valido | Redireciona para dashboard |
| 1.3 | Abrir `/estimates` sem cookie (janela anonima) | Redireciona para `/login?next=...` |
| 1.4 | Registo novo utilizador + onboarding | Org criada ou fluxo de entrada |
| 1.5 | Recuperacao password (`/reset`) | Email / redirect (se SMTP configurado no Supabase) |

---

## 2. Multi-empresa (008, 009)

| # | Passo | Esperado |
|---|--------|----------|
| 2.1 | Sidebar — trocar empresa | Dados da lista/dashboard mudam de org |
| 2.2 | `/admin/organizations` — criar empresa | Nova org ativa |
| 2.3 | Convite membro (011) — email ja registado | Aparece em lista de membros |
| 2.4 | Convite email inexistente | Mensagem a pedir registo primeiro |

---

## 3. Seguranca 012

| # | Passo | Esperado |
|---|--------|----------|
| 3.1 | Login como **membro** → Integracoes | Mensagem sem chaves/webhooks |
| 3.2 | Login como **admin** → Integracoes | Chaves API + webhooks |
| 3.3 | Membro nao ve prefixos de API keys (Table Editor / API) | RLS bloqueia SELECT |

---

## 4. Orcamentos e motor

| # | Passo | Esperado |
|---|--------|----------|
| 4.1 | Criar orcamento, adicionar linhas | Totais atualizam |
| 4.2 | Preco final manual (override) — valor muito baixo | Aviso de confirmacao |
| 4.3 | Override zero ou negativo | Erro de validacao |
| 4.4 | Workflow: avancar estados | draft → review → approved |
| 4.5 | Publicar versao | Versao incrementa + mensagem sucesso |
| 4.6 | Proposta + impressao (Ctrl+P) | Layout imprimivel |
| 4.7 | PDF interno | Custos visiveis, impressao OK |

---

## 5. Webhooks (010, 013)

| # | Passo | Esperado |
|---|--------|----------|
| 5.1 | Admin: criar webhook (ex. webhook.site) | Guardado |
| 5.2 | Publicar versao com webhook ativo | Mensagem `Webhooks: X/Y entregues` |
| 5.3 | Integracoes → Historico de envios | Linha `delivered` ou `failed` |
| 5.4 | Destino webhook.site | POST recebido com payload JSON |
| 5.5 | Membro publica versao (sem ser admin integracoes) | Webhook dispara (RPC 013) |

---

## 6. Modelos e portal

| # | Passo | Esperado |
|---|--------|----------|
| 6.1 | Modelos → Usar modelo | Novo orcamento criado |
| 6.2 | Modelo com atividade apagada do catalogo | Banner amarelo no editor |
| 6.3 | Partilhar proposta → link `/p/[token]` | Portal publico sem login |
| 6.4 | Link invalido | 404 ou mensagem amigavel |

---

## 7. API REST (010)

| # | Passo | Esperado |
|---|--------|----------|
| 7.1 | Criar chave API (admin) | Prefixo `vtc_` mostrado uma vez |
| 7.2 | `GET /api/v1/estimates` com `Authorization: Bearer vtc_...` | JSON lista |
| 7.3 | Chave revogada | 401 / erro |

---

## 8. Dashboard, audit, definicoes

| # | Passo | Esperado |
|---|--------|----------|
| 8.1 | Dashboard KPIs | Valores carregam (browser) |
| 8.2 | Audit log | Entradas apos alteracoes |
| 8.3 | Definicoes org | Nome, moeda, margens default guardam |

---

## 9. Deploy producao (Vercel)

Ver [`DEPLOY.md`](../DEPLOY.md).

| # | Passo | Esperado |
|---|--------|----------|
| 9.1 | `NEXT_PUBLIC_SITE_URL` = URL Vercel | Login nao redireciona para localhost |
| 9.2 | Supabase redirect URLs com dominio prod | OAuth / magic link OK |
| 9.3 | Sem `SUPABASE_INSECURE_SSL` em prod | Sem erros SSL no servidor |

---

## Migracoes Supabase — estado esperado

Aplicadas no projeto de referencia: **001 → 013**.

| Migracao | Se em falta |
|----------|-------------|
| 011 | Convites / lista membros falham |
| 012 | Membros veem API keys; org_id fraco |
| 013 | Sem historico webhooks; membros podem nao disparar hooks |

---

## Registo de validacao

| Data | Versao / commit | Validado por | Notas |
|------|-----------------|--------------|-------|
| | | | |
