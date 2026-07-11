# Guidelines: Node.js e CLI

Boas práticas seguidas neste projeto (e recomendadas para o que o `kav-cli`
vier a instalar em outros projetos).

## Node.js

- **ESM por padrão** (`"type": "module"`). Evite misturar CJS/ESM.
- **TypeScript em modo `strict`**. Não desligar checks para "resolver rápido".
- **Sem dependência nova sem necessidade real** — stdlib (`node:fs`,
  `node:path`, `node:url`, ...) resolve a maioria dos casos.
- **Erros são objetos `Error`**, nunca strings/valores soltos. Mensagens de
  erro devem dizer o que quebrou e, se possível, como corrigir.
- **`package-lock.json` sempre commitado** — builds reproduzíveis.
- **Semver**: `MAJOR.MINOR.PATCH`. Mudança que quebra comportamento do CLI é
  major.

## CLI

- **Exit codes corretos**: `0` sucesso, `!= 0` falha. Nunca engolir um erro e
  sair com `0`.
- **stdout para o resultado, stderr para erros/avisos** — permite pipes e
  scripts confiáveis (`kav install > out.txt` não deve misturar erro no meio).
- **`--help` e `--version` sempre funcionando** (o `commander` já cobre isso
  de graça).
- **Comandos são verbos** (`install`, não `installation`). Descrições curtas
  e diretas.
- **Nada de efeitos colaterais escondidos** — se um comando vai escrever
  arquivo, tocar em rede ou instalar algo, isso precisa estar no nome do
  comando ou na descrição, não ser surpresa.
- **Saída legível por humano por padrão**; se algum dia precisar de saída
  máquina-legível, é uma flag explícita (`--json`), não o padrão.

## Qualidade

- **Lint + format num único binário** (Biome) — sem divergência de regras
  entre ESLint e Prettier.
- **Knip** roda como parte do `check` para pegar dependência/export morto
  antes que vire dívida.
- **Sem teste formal para lógica trivial** (um `console.log`, sem
  branch/loop). Lógica não trivial (parsing, decisão, algo que instala coisa
  de verdade) precisa de verificação — ao menos um smoke test manual
  documentado, idealmente um teste automatizado.
