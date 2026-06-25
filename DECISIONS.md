# Decisões de arquitetura

1. **React, TypeScript e Vite:** entregam uma SPA pequena com contratos explícitos, feedback rápido no desenvolvimento e build estático.
2. **Estado local:** formulário, filtros e dados remotos pertencem às páginas; não há domínio compartilhado que justifique Redux.
3. **Fetch e AbortController:** evitam uma dependência HTTP e permitem cancelar respostas obsoletas ao trocar de rota.
4. **Filtros derivados:** a coleção original não é alterada; filtro e ordenação são funções puras e testáveis.
5. **Organização por feature:** UI, domínio, hooks e infraestrutura da busca permanecem próximos sem criar camadas vazias.
6. **Paginação completa:** filtros e total de estrelas representam todos os repositórios públicos do usuário; resultados parciais não são exibidos.
7. **Hospedagem estática na AWS:** o build será armazenado em um bucket S3 privado e entregue pelo CloudFront, usando Origin Access Control para impedir acesso público direto ao bucket. O deploy será automatizado pelo GitHub Actions com autenticação OIDC, sem chaves AWS permanentes no repositório. A produção usa o domínio `gitem.jhonattansantos.dev`, com certificado ACM em `us-east-1` e DNS apontando para o CloudFront.
8. **Cache offline no navegador:** snapshots completos de usuário e repositórios são persistidos em IndexedDB com `idb` somente após a coleção completa ser carregada. Em falha de conectividade, o app pode renderizar perfil, lista e detalhe de repositório a partir do snapshot local com aviso explícito de dados offline.
