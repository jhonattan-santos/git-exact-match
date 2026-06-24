# Git Exact Match

Aplicação React para buscar perfis públicos do GitHub, explorar todos os seus repositórios e consultar detalhes de cada projeto.

![Página inicial do Git Exact Match](docs/screenshots/main-flow.cy.ts/pagina-inicial.png)

## Aplicação pública

A URL de produção será adicionada aqui após a conexão deste repositório com a Vercel.

## Funcionalidades

- busca por username, com validação antes da chamada;
- perfil com nome, bio, localização, seguidores, seguindo, imagem e total de estrelas;
- carregamento paginado de todos os repositórios públicos;
- filtro por nome e quantidade mínima de estrelas;
- ordenação por nome ou estrelas, crescente e decrescente;
- filtros persistidos na query string;
- detalhe de repositório em rota própria, inclusive após refresh;
- feedback específico para loading, `404`, rate limit, rede, lista vazia e filtro sem resultados.

## Stack

- React 19, TypeScript 6 e Vite 8;
- React Router 7;
- Sass Modules;
- Vitest e React Testing Library;
- Cypress;
- Vercel para hospedagem estática.

## Executando localmente

Requer Node.js 24.17.0 e npm 11 ou versões compatíveis.

```bash
npm install
npm run dev
```

A aplicação estará disponível em `http://localhost:5173`.

### Comandos

```bash
npm run dev            # servidor de desenvolvimento
npm run lint           # análise estática
npm test               # testes unitários e de integração
npm run test:watch     # testes em modo interativo
npm run test:coverage  # relatório de cobertura
npm run cy:open        # interface do Cypress
npm run test:e2e       # servidor local + Cypress headless
npm run build          # checagem TypeScript e build de produção
npm run preview        # visualização local do build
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
    hooks/              ciclo de vida das consultas e cancelamento
    pages/              busca, resultados e detalhe
  styles/               reset, tokens e estilos globais
  test/                 setup e fixtures
cypress/e2e/            jornadas completas com API interceptada
```

As páginas consomem hooks que isolam o estado remoto. O cliente usa `fetch` e `AbortController`; ao mudar de rota ou desmontar uma página, a consulta anterior é cancelada. Filtros e ordenação são derivados de uma coleção imutável, sem estado global.

Mais contexto está em [DECISIONS.md](DECISIONS.md).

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

Os testes unitários cobrem validação, imutabilidade, filtros, ordenações, empate, paginação, rate limit, cancelamento, busca por botão/Enter, query string e estados de tela. O Cypress intercepta a API para validar busca, filtros, detalhes, refresh, `404`, erro de rede e viewport mobile sem depender de dados externos.

## Publicação na Vercel

1. importe este repositório pelo dashboard da Vercel;
2. mantenha o preset Vite, o comando `npm run build` e a saída `dist`;
3. publique a branch `main` como produção;
4. confirme acesso direto a `/`, `/users/:username` e `/users/:username/repos/:repository`.

O `vercel.json` reescreve rotas da SPA para `index.html`. A integração Git da Vercel cria previews para pull requests e uma nova produção a cada atualização da branch principal.

## Limitações e próximos passos

- a API anônima possui rate limit baixo e não acessa repositórios privados;
- perfis com muitos repositórios demandam várias chamadas sequenciais;
- não há cache offline nem persistente;
- uma evolução segura seria adicionar um BFF com cache, autenticação protegida, observabilidade de Web Vitals e monitoramento de erros.
