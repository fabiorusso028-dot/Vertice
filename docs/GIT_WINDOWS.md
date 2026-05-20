# Git no Windows — se `git` nao for reconhecido

O erro `The term 'git' is not recognized` significa que o **Git nao esta instalado** ou nao esta no **PATH** do Windows.

## Ordem correta (obrigatoria)

Execute **uma linha de cada vez**, nesta ordem. **Nao** cole varias linhas com `>>` no inicio — isso no PowerShell pode mudar o significado dos comandos.

| Ordem | Comando |
|-------|---------|
| 1 | `cd "c:\Users\Fabio.RUSSO\Documents\Software orçamento\vertice"` |
| 2 | `git init` |
| 3 | `git add .` |
| 4 | `git commit -m "Initial commit: Vertice"` |
| 5 | `git branch -M main` |
| 6 | `git remote add origin https://github.com/SEU_USER/SEU_REPO.git` |
| 7 | `git push -u origin main` |

Se correr `git push` **antes** de `git init` / `commit`, aparece `fatal: not a git repository` ou `no commits yet`.

## Opcao A — Instalar Git for Windows (recomendado)

1. Abre: [https://git-scm.com/download/win](https://git-scm.com/download/win)
2. Instala com as opcoes por defeito (inclui **Git Bash** e integracao com o Explorador).
3. **Fecha e volta a abrir** o PowerShell (ou o Cursor) para recarregar o PATH.
4. Verifica:

   ```powershell
   git --version
   ```

   Deve mostrar algo como `git version 2.x.x`.

5. Depois, na pasta do projeto:

   ```powershell
   cd "c:\Users\Fabio.RUSSO\Documents\Software orçamento\vertice"
   git init
   git add .
   git commit -m "Initial commit: Vertice"
   git branch -M main
   git remote add origin https://github.com/SEU_USER/SEU_REPO.git
   git push -u origin main
   ```

Substitui `SEU_USER/SEU_REPO` pelo URL real do repositorio no GitHub (ex. `fabiorusso028-dot/Vertice`).

## Opcao B — GitHub Desktop

1. [https://desktop.github.com/](https://desktop.github.com/)
2. Instala, inicia sessao no GitHub.
3. **File → Add local repository** (ou cria repo novo e escolhe a pasta `vertice`).
4. **Publish repository** para enviar o codigo ao GitHub.

Nao precisas de escrever `git` na linha de comandos.

## Aviso sobre `echo ... >> README.md`

Esse comando **acrescenta** texto ao fim do ficheiro e no PowerShell pode corromper encoding. Para o primeiro commit, usa apenas `git add .` sem alterar o README manualmente.

## Depois do push

Na Vercel: **Add New → Project** e escolhe o repositorio. Guia completo: [`DEPLOY.md`](../DEPLOY.md).
