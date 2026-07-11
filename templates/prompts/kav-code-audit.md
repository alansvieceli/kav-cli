# Code Audit

Auditar o projeto inteiro em modo somente leitura. Esta operação é deliberadamente
mais cara que `kav-code-review` e deve usar três subagents independentes em paralelo.

## Orquestração obrigatória

1. Ler as instruções do repositório e mapear módulos, entrypoints, build e testes.
2. Iniciar em paralelo os três custom agents instalados pelo KAV:
   - `kav-correctness-reviewer` — código e arquitetura.
   - `kav-security-reviewer` — segurança.
   - `kav-qa-reviewer` — QA e confiabilidade.
3. Dar a cada subagent o escopo do repositório e exigir arquivo, linha, cenário,
   impacto e evidência para cada achado.
4. Aguardar os três resultados antes de concluir.
5. Verificar os achados no código, remover duplicações e consolidar um único
   relatório ordenado por severidade.

Não alterar arquivos. Não transformar preferências de estilo em achados. Separar
problemas confirmados de hipóteses e de dívida técnica sem impacto demonstrado.
Não substituir silenciosamente um custom agent por análise no agente principal.
Se algum deles não estiver disponível, declarar a lacuna explicitamente.

O relatório final deve incluir: escopo auditado, achados bloqueantes/major/minor,
riscos não verificados e verificações executadas.
