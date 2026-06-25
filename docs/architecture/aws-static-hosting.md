# Arquitetura AWS de hospedagem estática

## Visão geral

```mermaid
flowchart TB
    subgraph PublicAccess["Acesso público"]
        direction TB
        Visitor["Pessoa usuária"]
        DNS["DNS personalizado<br/>gitem.jhonattansantos.dev"]
        CF["Amazon CloudFront<br/>HTTPS + CDN + SPA fallback"]
        ACM["ACM us-east-1<br/>certificado TLS"]

        Visitor -->|HTTPS| DNS
        DNS --> CF
        ACM -.-> CF
    end

    subgraph Delivery["Entrega contínua"]
        direction TB
        Developer["Pessoa desenvolvedora"]
        GH["GitHub"]
        Actions["GitHub Actions<br/>lint + testes + build"]
        Artifact["Artefato dist/"]

        Developer -->|pull request / merge| GH
        GH --> Actions
        Actions --> Artifact
    end

    subgraph AWS["AWS production"]
        direction TB
        STS["AWS STS"]
        Role["IAM role de deploy<br/>credenciais temporárias"]
        S3[("S3 privado<br/>build estático")]

        CF -->|Origin Access Control| S3
        Actions -->|OIDC| STS
        STS -->|assume role| Role
        Role -->|s3 sync dist/| S3
        Role -->|CloudFront invalidation| CF
    end

    classDef public fill:#e8f3ff,stroke:#2f6fad,color:#102033
    classDef delivery fill:#eef8ed,stroke:#3f7f3f,color:#102033
    classDef aws fill:#fff3df,stroke:#b56b00,color:#102033
    class Visitor,DNS,CF,ACM public
    class Developer,GH,Actions,Artifact delivery
    class STS,Role,S3 aws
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

S3 e CloudFront são serviços cobrados por uso e podem ter franquias ou créditos aplicáveis à conta. O template usa `PriceClass_100` para limitar a distribuição às regiões de menor custo, mas isso não constitui garantia de custo zero. A conta de produção possui um AWS Budget mensal de 5 USD com alerta por e-mail ao atingir esse limite.
