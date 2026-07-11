# Security Review

Realizar revisão defensiva somente dentro do escopo autorizado.

1. Mapear entradas, limites de confiança, ativos sensíveis e controles.
2. Traçar o fluxo real e verificar entrypoints e chamadores relevantes.
3. Priorizar autorização, injeção, segredos, exposição de dados, criptografia,
   desserialização, SSRF, traversal e configuração insegura.
4. Não afirmar CVEs ou vulnerabilidades sem evidência.

Não alterar arquivos salvo quando a solicitação pedir correção. Para cada
achado, citar arquivo e linha, pré-condições, impacto e mitigação mínima.
Separar vulnerabilidades confirmadas de hipóteses ainda não validadas.
