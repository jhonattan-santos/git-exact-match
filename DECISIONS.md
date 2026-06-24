# Decisões de arquitetura

1. **React, TypeScript e Vite:** entregam uma SPA pequena com contratos explícitos, feedback rápido no desenvolvimento e build estático.
2. **Estado local:** formulário, filtros e dados remotos pertencem às páginas; não há domínio compartilhado que justifique Redux.
3. **Fetch e AbortController:** evitam uma dependência HTTP e permitem cancelar respostas obsoletas ao trocar de rota.
4. **Filtros derivados:** a coleção original não é alterada; filtro e ordenação são funções puras e testáveis.
5. **Organização por feature:** UI, domínio, hooks e infraestrutura da busca permanecem próximos sem criar camadas vazias.
6. **Paginação completa:** filtros e total de estrelas representam todos os repositórios públicos do usuário; resultados parciais não são exibidos.
7. **Vercel com integração Git:** previews e produção são publicados sem guardar um token de deploy no repositório.
