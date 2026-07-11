# kav-cli

CLI que instala comandos e agents de desenvolvimento assistido por IA
(Claude Code, Codex, Cursor).

## Instalação

A partir do código-fonte:

```bash
npm install
npm link
```

O build (TypeScript -> `dist/`) roda automaticamente via `npm install`.

## Uso

```bash
kav               # abre o instalador interativo
kav install       # mesmo instalador, por compatibilidade
kav --help
kav --version
```

O instalador é um wizard com três telas: escolha o que instalar (setas +
Enter), escolha em quais ferramentas instalar — Claude Code, Codex e/ou
Cursor (setas navegam, espaço marca, `a` marca todas, ao menos uma é
obrigatória) e, por fim, o diretório de destino (usa o diretório atual como
padrão; Enter aceita o sugerido).

## Conteúdo a ser instalado

O CLI instala cinco operações manuais: `kav-code-review`, `kav-code-audit`,
`kav-documentation`, `kav-security-review` e `kav-qa`.

| Ferramenta | Como chamar |
|---|---|
| Claude Code | `/kav-code-review` |
| Cursor | `/kav-code-review` |
| Codex | `$kav-code-review` |

`kav-code-review` revisa o diff atual com baixo custo. `kav-code-audit` audita
o projeto inteiro e coordena três subagents em paralelo: código/arquitetura,
segurança e QA/confiabilidade.

O `kav-code-audit` chama três custom agents: `kav-correctness-reviewer`,
`kav-security-reviewer` e `kav-qa-reviewer`. Eles herdam o modelo da sessão por padrão;
o modelo pode ser fixado nos adapters em `.claude/agents/`, `.cursor/agents/`
ou `.codex/agents/` depois da instalação.

Os prompts canônicos ficam em [templates/prompts/](templates/prompts/). Claude
e Cursor recebem commands; Codex recebe skills com invocação implícita
desativada. Só são copiados os arquivos das ferramentas marcadas na segunda
tela do wizard; os prompts/agents canônicos do `kav` (`.kav/prompts`,
`.kav/agents`) são sempre instalados. Arquivos gerenciados existentes são
substituídos sem confirmação. Ao final, o CLI informa quantos arquivos foram
copiados e quantos atualizados.

O CLI também adiciona ao `.gitignore` do projeto somente as pastas que ele
gerencia, preservando outras configurações de Claude, Cursor e Codex.

## Desenvolvimento

- Fonte em TypeScript (`src/`), compilado para `dist/`.
- Convenções e regras do projeto: [AGENTS.md](AGENTS.md).
- Boas práticas de Node.js/CLI seguidas aqui: [docs/GUIDELINES.md](docs/GUIDELINES.md).

```bash
npm run build   # compila src/ -> dist/
npm test        # testa a instalação dos comandos
npm run lint    # biome check
npm run format  # biome format --write
npm run check   # biome check + knip
```
