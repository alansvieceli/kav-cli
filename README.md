# kav-cli

CLI para instalar uma SDLC (ciclo de desenvolvimento) voltada a
desenvolvimento assistido por IA.

## Instalação

A partir do código-fonte:

```bash
npm install
npm link
```

O build (TypeScript -> `dist/`) roda automaticamente via `npm install`.

## Uso

```bash
kav install       # instala os comandos no projeto atual
kav --help
kav --version
```

## Conteúdo a ser instalado

O CLI instala cinco operações manuais: `code-review`, `code-audit`,
`documentation`, `security-review` e `qa`.

| Ferramenta | Como chamar |
|---|---|
| Claude Code | `/code-review` |
| Cursor | `/code-review` |
| Codex | `$code-review` |

`code-review` revisa o diff atual com baixo custo. `code-audit` audita o
projeto inteiro e coordena três subagents em paralelo: código/arquitetura,
segurança e QA/confiabilidade.

O `code-audit` chama três custom agents: `correctness-reviewer`,
`security-reviewer` e `qa-reviewer`. Eles herdam o modelo da sessão por padrão;
o modelo pode ser fixado nos adapters em `.claude/agents/`, `.cursor/agents/`
ou `.codex/agents/` depois da instalação.

Os prompts canônicos ficam em [templates/prompts/](templates/prompts/). Claude
e Cursor recebem commands; Codex recebe skills com invocação implícita
desativada. O instalador não sobrescreve arquivos existentes.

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
