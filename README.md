# Git Exact Match

Aplicação React para buscar perfis públicos do GitHub, explorar todos os seus repositórios e consultar detalhes de cada projeto.

![Página inicial do Git Exact Match](docs/screenshots/main-flow.cy.ts/pagina-inicial.png)

## Aplicação pública

A aplicação está publicada em [https://gitem.jhonattansantos.dev](https://gitem.jhonattansantos.dev).

### PageSpeed Insights

Relatórios disponíveis para conferência:

- [Desktop](https://pagespeed.web.dev/analysis/https-gitem-jhonattansantos-dev/zmegxtaun6?form_factor=desktop)
- [Mobile](https://pagespeed.web.dev/analysis/https-gitem-jhonattansantos-dev/zmegxtaun6?form_factor=mobile)

## Funcionalidades

- busca por username, com validação antes da chamada;
- perfil com nome, bio, localização, seguidores, seguindo, imagem e total de estrelas;
- carregamento paginado de todos os repositórios públicos;
- paginação visual com seis repositórios por página;
- filtro por nome e quantidade mínima de estrelas;
- ordenação por nome ou estrelas, crescente e decrescente;
- filtros persistidos na query string;
- detalhe de repositório em rota própria, inclusive após refresh;
- cache offline local para perfis e repositórios já carregados por completo;
- indicador global de status online/offline no cabeçalho;
- feedback específico para loading, `404`, rate limit, rede, lista vazia e filtro sem resultados.

## Stack

- React 19, TypeScript 6 e Vite 8;
- React Router 7;
- IndexedDB com `idb`;
- Sass Modules;
- Vitest e React Testing Library;
- Cypress;
- Amazon S3 e CloudFront para hospedagem estática.

A página inicial utiliza a ilustração **Code Thinking**, do [unDraw](https://undraw.co/illustrations), com a cor principal adaptada aos tokens visuais do projeto.

## Executando localmente

Requer Node.js 24.17.0 e npm 11 ou versões compatíveis.

```bash
npm install
npm run dev
```

A aplicação estará disponível em `http://localhost:5173`.

### Comandos

```bash
npm run dev            # servidor Vite para desenvolvimento
npm run dev:e2e        # servidor Vite fixo em 127.0.0.1:5173 para Cypress
npm run lint           # análise estática com oxlint
npm test               # testes unitários e de integração
npm run test:watch     # testes em modo interativo
npm run test:coverage  # relatório de cobertura
npm run cy:open        # interface interativa do Cypress
npm run cy:run         # Cypress headless contra um servidor já disponível
npm run test:e2e       # dev:e2e + Cypress headless
npm run build          # checagem TypeScript e build de produção
npm run preview        # visualização local do build
npm run check          # lint + testes + build
npm run check:all      # check + E2E
```

## Arquitetura

```text
src/
  app/                  rotas e composição da aplicação
  components/           UI compartilhada e feedbacks
  features/github-user/
    api/                contratos e cliente da GitHub REST API
    components/         perfil, filtros e cards
    domain/             validação, filtro e ordenação puros
    hooks/              ciclo de vida das consultas, cache e cancelamento
    pages/              busca, resultados e detalhe
  hooks/                estado compartilhado do navegador
  styles/               reset, tokens e estilos globais
  test/                 setup e fixtures
cypress/e2e/            jornadas completas com API interceptada
```

As páginas consomem hooks que isolam o estado remoto. O cliente usa `fetch` e `AbortController`; ao mudar de rota ou desmontar uma página, a consulta anterior é cancelada. Filtros e ordenação são derivados de uma coleção imutável, sem estado global. O cabeçalho observa eventos `online` e `offline` do navegador para indicar conectividade.

## Cache offline

O cache local usa IndexedDB via `idb` e fica no banco `git-exact-match`, object store `github-user-cache`. Cada registro é indexado pelo username normalizado e contém:

- dados públicos do usuário;
- coleção completa de repositórios públicos;
- data de gravação (`cachedAt`).

O app grava o cache somente depois que o perfil e todos os repositórios públicos são carregados com sucesso. Isso preserva a regra de que totais, filtros, ordenação e paginação sempre derivam de uma coleção completa. Quando uma busca falha por conectividade, o app tenta recuperar o snapshot local daquele usuário. Se existir, a página de resultados e a rota de detalhe podem renderizar os dados salvos com o aviso **Dados offline**; se não existir, o erro de rede continua sendo exibido.

O cache é por origem do navegador. Dados salvos em `http://localhost:5173` não aparecem em `https://gitem.jhonattansantos.dev`, e o inverso também é verdadeiro. Limpar dados do site no navegador remove os snapshots.

Mais contexto está em [DECISIONS.md](DECISIONS.md).

## Colaboração no VS Code e com Codex

O repositório inclui configuração compartilhada para reduzir diferenças entre ambientes:

- `AGENTS.md` define regras globais, comandos obrigatórios e Definition of Done;
- `src/features/github-user/AGENTS.md` protege invariantes específicos do domínio;
- `.agents/skills/validate-domain-change` orienta a validação por Use Cases e pode ser chamado com `$validate-domain-change`;
- `.vscode/extensions.json` recomenda Codex, Oxc, Vitest Explorer e preview Mermaid;
- `.vscode/tasks.json` expõe desenvolvimento e quality gates pela paleta **Tasks: Run Task**;
- `.editorconfig` padroniza charset, final de linha e indentação.

Os contratos funcionais vivem em `docs/domains/github-user`, e a relação entre UCs e testes fica em `docs/quality/traceability.md`. Mudanças observáveis devem atualizar implementação, critérios de aceitação, testes e rastreabilidade no mesmo PR.

## API, paginação e limites

A aplicação usa apenas endpoints públicos da GitHub REST API e não inclui token no bundle. Cada página solicita até 100 repositórios e continua até receber uma página incompleta. Se qualquer página falhar, o conjunto inteiro é descartado para não apresentar filtros ou totais incorretos.

Consultas sem autenticação estão sujeitas ao limite primário de 60 requisições por hora por endereço IP. Perfis com centenas de repositórios consomem mais de uma requisição por busca, e a interface apresenta um estado específico quando o limite é atingido.

## Acessibilidade e performance

- landmarks, headings e elementos semânticos;
- labels reais, mensagens com `aria-live` e erros com `role="alert"`;
- navegação por teclado e foco visível;
- contraste alto e suporte a redução de movimento;
- dimensões reservadas para avatar, evitando layout shift;
- layout mobile-first sem biblioteca visual ou dependências supérfluas.

## Estratégia de testes

Os testes unitários cobrem validação, imutabilidade, filtros, ordenações, empate, paginação, rate limit, cancelamento, cache offline, busca por botão/Enter, query string e estados de tela. O Cypress intercepta a API para validar busca, filtros, detalhes, refresh, `404`, erro de rede e viewport mobile sem depender de dados externos.

## Publicação na AWS

A arquitetura detalhada, incluindo os diagramas Mermaid e os limites de segurança, está em [docs/architecture/aws-static-hosting.md](docs/architecture/aws-static-hosting.md). O procedimento de bootstrap e a configuração do GitHub estão em [infra/README.md](infra/README.md).

- **S3:** armazena somente os arquivos gerados em `dist/`, com acesso público bloqueado.
- **CloudFront:** fornece CDN, HTTPS e acesso ao bucket por Origin Access Control, mecanismo recomendado pela AWS.
- **Fallback da SPA:** respostas `403` e `404` para rotas sem arquivo físico retornam `/index.html` com status `200`, permitindo refresh nas rotas do React Router.
- **GitHub Actions:** executa lint, testes e build; depois usa OIDC para assumir uma role IAM, sincronizar `dist/` com o bucket e invalidar o cache do CloudFront.
- **Route 53 e ACM:** o domínio `gitem.jhonattansantos.dev` aponta para a distribuição CloudFront. O certificado público do ACM deve existir em `us-east-1` para uso no CloudFront.

O domínio público usa DNS personalizado sobre CloudFront. O Route 53 não é inteiramente gratuito: uma zona pública possui cobrança mensal e o registro de domínio é anual, conforme a [tabela oficial de preços](https://aws.amazon.com/route53/pricing/).

Os templates CloudFormation versionados criam a hospedagem e uma role de deploy com privilégio mínimo. A infraestrutura de produção está ativa em `gitem.jhonattansantos.dev`. O workflow `.github/workflows/ci-deploy.yml` publica somente depois que lint, testes, build e Cypress passam. Nenhuma access key da AWS deve ser criada no GitHub: a autenticação usa OIDC e credenciais temporárias.

## Limitações e próximos passos

- a API anônima possui rate limit baixo e não acessa repositórios privados;
- perfis com muitos repositórios demandam várias chamadas sequenciais;
- o cache offline é local ao navegador e não sincroniza entre dispositivos.
