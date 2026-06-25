# Decisões de arquitetura

1. **React, TypeScript e Vite:** entregam uma SPA pequena com contratos explícitos, feedback rápido no desenvolvimento e build estático.
2. **Estado local:** formulário, filtros e dados remotos pertencem às páginas; não há domínio compartilhado que justifique Redux.
3. **Fetch e AbortController:** evitam uma dependência HTTP e permitem cancelar respostas obsoletas ao trocar de rota.
4. **Filtros derivados:** a coleção original não é alterada; filtro e ordenação são funções puras e testáveis.
5. **Organização por feature:** UI, domínio, hooks e infraestrutura da busca permanecem próximos sem criar camadas vazias.
6. **Paginação completa:** filtros e total de estrelas representam todos os repositórios públicos do usuário; resultados parciais não são exibidos.
7. **Hospedagem estática na AWS:** o build será armazenado em um bucket S3 privado e entregue pelo CloudFront, usando Origin Access Control para impedir acesso público direto ao bucket. O deploy será automatizado pelo GitHub Actions com autenticação OIDC, sem chaves AWS permanentes no repositório. Domínio próprio será opcional, com certificado ACM e DNS no Route 53.
