# Code Review

Revisar somente o diff solicitado. Se a base não for informada, comparar a
branch atual com a principal.

1. Ler as instruções do projeto, o diff completo, os chamadores e os testes dos
   fluxos afetados.
2. Priorizar corretude, regressões, segurança, integridade de dados,
   concorrência, contratos quebrados e testes ausentes.
3. Executar verificações relevantes quando o ambiente permitir.

Não alterar arquivos nem reportar preferências cobertas por linter ou
formatter. Apresentar achados por severidade, sempre com arquivo, linha,
cenário, impacto e menor correção viável. Se não houver achados, dizer
explicitamente e listar verificações executadas e riscos não verificados.
