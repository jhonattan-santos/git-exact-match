# Infraestrutura AWS

Este diretório contém o bootstrap da hospedagem do Git Exact Match. A aplicação usa S3 privado, CloudFront e autenticação OIDC do GitHub Actions.

## Pré-requisitos de segurança

1. Entre na conta nova como root somente para o bootstrap administrativo.
2. Ative MFA no root e não crie access key para ele.
3. Crie uma identidade administrativa humana com MFA e encerre a sessão root.
4. Configure alertas do Free Tier e um AWS Budget antes de provisionar recursos.
5. Confirme a conta ativa com `aws sts get-caller-identity` antes de executar qualquer comando.

O perfil AWS padrão já existente nesta máquina aponta para uma identidade de outro projeto. Ele não deve ser usado neste bootstrap. Para evitar chaves permanentes, execute os comandos pelo AWS CloudShell autenticado na conta nova ou configure um perfil temporário separado.

> Em uma conta nova que ainda utiliza o plano gratuito, não habilite AWS Organizations apenas para obter IAM Identity Center sem antes conferir o impacto no plano. Para este bootstrap pequeno, uma identidade IAM administrativa com acesso ao console, MFA e sem access key é suficiente; o pipeline usa OIDC.

## 1. Criar S3 e CloudFront

No AWS Console, abra **CloudFormation**, escolha **Create stack → With new resources**, faça upload de `infra/cloudformation/static-site.yaml` e use:

- Stack name: `git-exact-match-production-site`
- `ProjectName`: `git-exact-match`
- `EnvironmentName`: `production`

Não são necessárias capabilities IAM nessa pilha. A criação da distribuição pode levar alguns minutos. Ao concluir, copie os quatro valores da aba **Outputs**.

O mesmo provisionamento pode ser feito em um terminal autenticado na conta correta:

```bash
aws cloudformation deploy \
  --region us-east-1 \
  --template-file infra/cloudformation/static-site.yaml \
  --stack-name git-exact-match-production-site \
  --parameter-overrides \
    ProjectName=git-exact-match \
    EnvironmentName=production
```

```bash
aws cloudformation describe-stacks \
  --region us-east-1 \
  --stack-name git-exact-match-production-site \
  --query 'Stacks[0].Outputs[*].[OutputKey,OutputValue]' \
  --output table
```

## 2. Criar a confiança OIDC do GitHub

Crie uma segunda stack com `infra/cloudformation/github-oidc-role.yaml`:

- Stack name: `git-exact-match-production-deploy`
- `GitHubOwner`: `jhonattan-santos`
- `GitHubRepository`: `git-exact-match`
- `GitHubEnvironment`: `production`
- `SiteBucketName`: output `SiteBucketName` da primeira stack
- `CloudFrontDistributionId`: output de mesmo nome da primeira stack
- `ExistingGitHubOidcProviderArn`: deixe vazio se a conta ainda não possui o provider `token.actions.githubusercontent.com`

Na confirmação, autorize a capability `CAPABILITY_NAMED_IAM`. Pelo terminal:

```bash
aws cloudformation deploy \
  --region us-east-1 \
  --template-file infra/cloudformation/github-oidc-role.yaml \
  --stack-name git-exact-match-production-deploy \
  --capabilities CAPABILITY_NAMED_IAM \
  --parameter-overrides \
    ProjectName=git-exact-match \
    EnvironmentName=production \
    GitHubOwner=jhonattan-santos \
    GitHubRepository=git-exact-match \
    GitHubEnvironment=production \
    SiteBucketName=COLE_O_BUCKET \
    CloudFrontDistributionId=COLE_A_DISTRIBUICAO
```

Se o provider OIDC já existir na conta, informe também `ExistingGitHubOidcProviderArn=arn:aws:iam::CONTA:oidc-provider/token.actions.githubusercontent.com`. CloudFormation não pode criar um provider duplicado.

## 3. Configurar o GitHub

Em **Settings → Environments**, crie o environment `production`, restrinja deployment branches para `main` e cadastre estas **environment variables**:

| Variável | Valor |
| --- | --- |
| `AWS_REGION` | `us-east-1` |
| `AWS_ROLE_ARN` | output `GitHubDeployRoleArn` da segunda stack |
| `AWS_S3_BUCKET` | output `SiteBucketName` da primeira stack |
| `AWS_CLOUDFRONT_DISTRIBUTION_ID` | output correspondente da primeira stack |
| `AWS_PUBLIC_URL` | `https://gitem.jhonattansantos.dev` |

Esses identificadores não são segredos. Não crie secrets `AWS_ACCESS_KEY_ID` nem `AWS_SECRET_ACCESS_KEY`. O workflow `.github/workflows/ci-deploy.yml` solicita `id-token: write` e troca o token do GitHub por uma sessão AWS temporária.

Em **Settings → Branches**, proteja `main`, exija pull request e torne o job **Quality gates** obrigatório. O deploy acontece após merge em `main` ou por execução manual do workflow.

## 4. Validar o primeiro deploy

Depois do workflow verde:

- abra `AWS_PUBLIC_URL` em uma janela anônima;
- acesse diretamente `/users/octocat` e confirme que o React Router carrega;
- teste desktop e viewport mobile;
- confirme no S3 que o bucket continua sem acesso público;
- confirme no histórico da role que a sessão foi assumida pelo GitHub OIDC.

## Domínio personalizado

O domínio público de produção é `gitem.jhonattansantos.dev`. Para que ele funcione no CloudFront:

- o certificado público do ACM deve cobrir `gitem.jhonattansantos.dev` e estar em `us-east-1`;
- a distribuição CloudFront deve listar `gitem.jhonattansantos.dev` em **Alternate domain names (CNAMEs)**;
- o DNS deve apontar `gitem.jhonattansantos.dev` para o domínio da distribuição CloudFront;
- a variável `AWS_PUBLIC_URL` do environment `production` deve usar `https://gitem.jhonattansantos.dev`.

Se o DNS for apontado antes de o alias e o certificado estarem ativos na distribuição, o CloudFront pode responder `403 Bad request` para o host personalizado.

## Remoção

A exclusão das stacks remove CloudFront, OAC, policies e role, mas o bucket possui `DeletionPolicy: Retain`. Para removê-lo, esvazie todas as versões conscientemente e exclua o bucket de forma separada.
