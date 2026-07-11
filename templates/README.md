# templates/

Cada operação possui um prompt canônico em `prompts/`. Os entrypoints por
ferramenta apenas mandam ler esse prompt depois que o usuário os invoca.

| Fonte | Destino | Uso |
|---|---|---|
| `prompts/*.md` | `.kav/prompts/*.md` | Conteúdo canônico |
| `claude/commands/*.md` | `.claude/commands/*.md` | `/nome` no Claude Code |
| `cursor/commands/*.md` | `.cursor/commands/*.md` | `/nome` no Cursor |
| `codex/skills/<nome>/` | `.agents/skills/<nome>/` | `$nome` no Codex, somente manual |
| `agent-prompts/*.md` | `.kav/agents/*.md` | Instruções canônicas dos custom agents |
| `claude/agents/*.md` | `.claude/agents/*.md` | Custom agents do Claude Code |
| `cursor/agents/*.md` | `.cursor/agents/*.md` | Custom agents do Cursor |
| `codex/agents/*.toml` | `.codex/agents/*.toml` | Custom agents do Codex |

Operações disponíveis: `kav-code-review`, `kav-code-audit`, `kav-documentation`,
`kav-security-review` e `kav-qa`. `kav-code-audit` coordena três subagents; as
demais executam no agente atual. Para alterar comportamento, edite somente o
arquivo em `prompts/`.

Os custom agents usam `model: inherit` (ou herança por omissão no Codex). Para
fixar modelos diferentes por especialista, altere o campo `model` no adapter da
ferramenta correspondente; o prompt de comportamento continua centralizado em
`agent-prompts/`.

Durante a instalação, esses destinos são sobrescritos e adicionados ao
`.gitignore` do projeto. Arquivos fora dos caminhos listados nesta tabela não
são ignorados nem alterados.
