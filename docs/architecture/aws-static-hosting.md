# Arquitetura AWS de hospedagem estática

## Visão geral

```mermaid
flowchart LR
    Visitor[Pessoa usuária] -->|HTTPS| CF[Amazon CloudFront]
    CF -->|Origin Access Control| S3[(Amazon S3 privado)]

    Developer[Pessoa desenvolvedora] -->|pull request / merge| GH[GitHub]
    GH --> Actions[GitHub Actions]
    Actions -->|lint, testes e build| Artifact[Artefato dist/]
    Actions -->|OIDC: credencial temporária| STS[AWS STS]
    STS -->|assume role| Role[IAM role de deploy]
    Role -->|s3:PutObject / DeleteObject| S3
    Role -->|CreateInvalidation| CF

    R53[DNS personalizado] -. gitem.jhonattansantos.dev .-> CF
    ACM[ACM em us-east-1] -. certificado .-> CF
```

O bucket não é um website público. O CloudFront lê os objetos por Origin Access Control (OAC), enquanto o bloqueio de acesso público do S3 permanece habilitado. A URL pública canônica é `https://gitem.jhonattansantos.dev`.

## Fluxo de entrega

```mermaid
sequenceDiagram
    actor Dev as Pessoa desenvolvedora
    participant GitHub
    participant CI as GitHub Actions
    participant AWS as AWS STS
    participant S3
    participant CF as CloudFront

    Dev->>GitHub: merge na main
    GitHub->>CI: dispara workflow
    CI->>CI: npm ci + check + Cypress
    CI->>AWS: solicita sessão via OIDC
    AWS-->>CI: credencial temporária da role
    CI->>S3: sincroniza dist/
    CI->>CF: invalida o cache
    CI->>CF: smoke test da URL pública
```

## Limites de segurança

- A conta root não cria access key e não é usada pelo pipeline.
- O GitHub recebe credenciais temporárias pelo OIDC; não existem `AWS_ACCESS_KEY_ID` ou `AWS_SECRET_ACCESS_KEY` no repositório.
- A trust policy aceita somente o repositório `jhonattan-santos/git-exact-match` no environment `production`.
- A role pode alterar objetos de um único bucket e invalidar uma única distribuição. Ela não pode criar ou modificar recursos AWS.
- O environment `production` deve aceitar deploy somente da branch `main`.
- O bucket e suas versões são retidos caso a stack seja removida acidentalmente.

## Componentes e responsabilidade

| Componente | Responsabilidade |
| --- | --- |
| CloudFormation `static-site` | S3 privado, bucket policy, OAC, cache policy e distribuição CloudFront |
| CloudFormation `github-oidc-role` | provedor OIDC da conta e role IAM de deploy com privilégio mínimo |
| Workflow `ci-deploy` | quality gates, build, upload, invalidação e smoke test |
| GitHub environment `production` | variáveis públicas da infraestrutura e proteção do deploy |

## Decisões operacionais

- A região operacional sugerida é `us-east-1`; o CloudFront é global, mas a stack e o bucket ficam nessa região.
- `index.html` recebe `no-cache`; assets versionados recebem cache imutável de um ano.
- Erros `403` e `404` do origin retornam `/index.html` para suportar acesso direto às rotas do React Router.
- O domínio `gitem.jhonattansantos.dev` deve estar cadastrado como alternate domain name da distribuição. O certificado do CloudFront deve existir no ACM em `us-east-1`.

## Riscos e custo

S3 e CloudFront são serviços cobrados por uso e podem ter franquias ou créditos aplicáveis à conta. O template usa `PriceClass_100` para limitar a distribuição às regiões de menor custo, mas isso não constitui garantia de custo zero. Antes do primeiro deploy, configure MFA, alertas de Free Tier e um AWS Budget.
