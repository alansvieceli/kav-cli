# AGENTS.md

Instruções para qualquer agente de IA (Claude Code, Codex, Cursor, etc.) trabalhando neste repositório.

## O que é este projeto

`kav-cli` é uma CLI Node.js interativa (comando `kav`) que instala e atualiza
comandos manuais e custom agents em outros projetos, com suporte a Claude Code,
Cursor e Codex.

## Stack

- TypeScript (fonte em `src/`, compilado para `dist/` via `tsc`).
- ESM (`type: module`).
- `commander` para parsing de comandos/opções.
- `@biomejs/biome` para lint + format.
- `knip` para detectar dependências/exports não usados.

## Comandos

```bash
npm run build    # compila src/ -> dist/
npm run lint     # biome check .
npm run format   # biome format --write .
npm run check    # biome check . + knip
```

`npm install` / `npm link` já rodam `build` automaticamente (hook `prepare`).

## Convenções

- TypeScript em modo `strict`. Sem `any` implícito.
- Um arquivo = uma responsabilidade clara. Não adicionar abstrações
  (interfaces, factories, config) para um único caso de uso.
- Sem dependências novas se stdlib/dependência já instalada resolver.
- Ver [docs/GUIDELINES.md](docs/GUIDELINES.md) para boas práticas de
  Node.js/CLI seguidas neste projeto.

## Regra obrigatória: manter o README atualizado

**Sempre que uma tarefa, feature ou mudança de comportamento for concluída,
atualize o `README.md`** para refletir o estado atual do projeto (comandos
disponíveis, instalação, uso). Não deixe o README descrever uma versão
anterior do CLI.
