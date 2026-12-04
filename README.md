# Plataforma Quark — Website, Painel Administrativo & API

Aplicação full-stack em **Next.js 15 (App Router)** composta pela **landing page oficial da Plataforma Quark**, **painel administrativo completo**, **CMS de Blog com editor rico (Slate)**, **gerenciador de notícias (*Quark na Mídia*)**, **armazenamento de mídias no Amazon S3**, **autenticação por sessão JWT em PostgreSQL** e **documentação interativa Swagger / OpenAPI 3.0.3**.

> **Contexto Institucional:** Projeto desenvolvido em **2024** durante o **Programa MedioTec da FACEPE** (Fundação de Amparo à Ciência e Tecnologia do Estado de Pernambuco), que associou a **ETE Porto Digital** à **Plataforma Quark**.
>
> **Nota de Portfólio (`caiomta/quark`):** Este fork recupera integralmente o painel administrativo, o CMS do blog e toda a arquitetura de API back-end desenvolvidos durante o projeto — os quais haviam sido removidos antes da entrega final no repositório original (`gabrielvedova/quark-website`) — preservando simultaneamente todas as melhorias visuais e funcionais implementadas posteriormente na landing page.

---

## Links Oficiais da Plataforma Quark

- **Website:** [plataformaquark.com](https://plataformaquark.com)
- **Google Play Store (Android):** [Quark no Google Play](https://play.google.com/store/apps/details?id=br.com.eduquark)
- **Apple App Store (iOS):** [Quark na App Store](https://apps.apple.com/br/app/quark/id1610958564)
- **Contato Comercial:** `comercial@escolahappen.com.br`

---

## Sumário

- [Funcionalidades](#funcionalidades)
  - [Landing Page Pública](#1-landing-page-pública)
  - [Painel Administrativo e CMS](#2-painel-administrativo-e-cms)
- [Arquitetura, Banco de Dados e Segurança](#arquitetura-banco-de-dados-e-segurança)
  - [Stack Tecnológica](#stack-tecnológica)
  - [Modelagem Prisma / PostgreSQL](#modelagem-prisma--postgresql)
  - [Autenticação e Sessões](#autenticação-e-sessões)
  - [Estratégia de Imagens (CDN vs. AWS S3)](#estratégia-de-imagens-cdn-vs-aws-s3)
  - [Módulos Internos (`lib/`)](#módulos-internos-lib)
- [Estrutura de Diretórios](#estrutura-de-diretórios)
- [Documentação da API e Swagger](#documentação-da-api-e-swagger)
- [Configuração e Execução Local](#configuração-e-execução-local)
  - [Bootstrap do Primeiro Administrador](#bootstrap-do-primeiro-administrador)
- [Deploy em Produção (AWS Elastic Beanstalk)](#deploy-em-produção-aws-elastic-beanstalk)
- [Créditos](#créditos)

---

## Funcionalidades

### 1. Landing Page Pública

| Seção / Componente | Arquivo | Âncora | Descrição |
| :--- | :--- | :--- | :--- |
| **Menu** | `components/menu/Menu.jsx` | `#menu` | Barra de navegação responsiva com menu hambúrguer mobile e *smooth scroll* compensando a altura do cabeçalho. |
| **Home (Hero)** | `components/home/Home.jsx` | `#QuemSomos` | Proposta de valor voltada à empregabilidade jovem via *soft skills*, links para Google Play / App Store e carrossel de telas. |
| **Diferenciais** | `components/diferenciais/Diferenciais.jsx` | `#Diferenciais` | Apresentação dos pilares: **Metodologia** (*microlearning*, gamificação, múltiplos formatos), **Certificados** e **IA Generativa**. |
| **Depoimentos** | `components/depoimentos/Depoimentos.jsx` | `#Depoimentos` | Player YouTube incorporado e carrossel responsivo de depoimentos de alunos (Embarque Digital, ETEMAC, ADS, SI). |
| **Perguntas (FAQ)** | `components/perguntas/Perguntas.jsx` | — | Acordeão interativo sobre contratação, público-alvo e canais de atendimento. |
| **Quark em Números** | `components/conquistas/Conquistas.jsx` | — | Métricas de alcance (**+60 municípios**, **+40.000 alunos**, **+60.000 certificados**, **+120.000 horas**) e botão **"Fale com a gente"**. |
| **Fale Conosco** | `components/inscricao/Enrollment.jsx` | — | Modal com validação client-side, máscara automática de telefone brasileiro e envio para `POST /api/fale-conosco` (AWS SES). |
| **Quark na Mídia** | `components/blog/Blog.jsx` | `#Blog` | Carrossel dinâmico alimentado por `GET /api/quark-na-midia`, exibindo cards clicáveis com título, descrição, miniatura e data formatada em `pt-BR`. |
| **Clientes e Parceiros** | `components/patrocinio/Patrocinio.jsx` | `#Clientes` | Grade com logotipos de instituições parceiras carregados a partir de `lib/site-images.ts`. |
| **Carrossel Reutilizável** | `components/slide/Slide.jsx` | — | Componente genérico sobre `react-slick` usado em `Home` e `Conquistas`. |

### 2. Painel Administrativo e CMS

Todas as rotas sob `/admin/*` são protegidas por `app/admin/layout.jsx` (`isAdminAuthenticated()`), redirecionando visitantes sem sessão ativa para `/login`.

| Rota | Descrição |
| :--- | :--- |
| `/login` | Autenticação de administradores (`POST /api/login`). Usuários já autenticados são redirecionados para `/admin`. |
| `/admin` | Redireciona para `/admin/quark-na-midia`. |
| `/admin/quark-na-midia` | Listagem, busca (`SearchBar`), criação (`/admin/quark-na-midia/novo`), edição (`/admin/quark-na-midia/editar/[id]`) e exclusão de manchetes exibidas na landing page. |
| `/admin/blog` | CMS completo de postagens com filtro entre publicadas e rascunhos (`FilterPosts`), pesquisa por título/conteúdo/autor, arquivamento/publicação e exclusão. |
| `/admin/blog/posts/novo` | Criação de artigos com upload de miniatura e editor rico **Slate** (`TextEditor`) com negrito, itálico, sublinhado, tachado, citações, listas, links e incorporação de imagens enviadas ao S3. |
| `/admin/blog/posts/[id]` | Edição de postagens existentes com carregamento via `GET /api/blog/posts?id={id}` e confirmação via `PopUp`. |
| `/admin/meu-perfil` | Edição de nome, cargo e foto de perfil do administrador autenticado (`GET` / `PUT` / `DELETE /api/admin`). |
| `/admin/meu-perfil/alterar-senha` | Alteração de senha com verificação da senha atual e regras de complexidade (`PATCH /api/admin/change-password`). |
| `/admin/meu-perfil/alterar-username` | Alteração de username com verificação de senha e unicidade (`PATCH /api/admin/change-username`). |
| `/admin/novo` | Cadastro de novos administradores (`POST /api/admin`). |
| `/admin/logout` | Encerramento da sessão ativa (`POST /api/logout`) e redirecionamento para `/login`. |

---

## Arquitetura, Banco de Dados e Segurança

### Stack Tecnológica

| Camada | Tecnologias |
| :--- | :--- |
| **Front-end & Framework** | Next.js `^15.0.0` (App Router), React `^18.2.0`, TypeScript `^5`, CSS Modules, Tailwind CSS `^3.4.1`, `react-slick`, `react-icons`, `date-fns` |
| **Editor Rico & Sanitização** | `slate` (`0.112.0`), `slate-dom` (`0.111.0`), `slate-history` (`0.110.3`), `slate-react` (`0.112.0`), `dompurify`, `jsdom` |
| **Back-end & Validação** | Next.js Route Handlers, `zod` (`^3.23.8`), `file-type` (`^19.6.0`), `lru-cache` (`^11.0.2`), `server-only` |
| **Banco de Dados & Auth** | PostgreSQL + Prisma ORM (`@prisma/client` / `prisma`), `argon2` (`^0.41.1`), `jose` (`^5.10.0`) |
| **Serviços AWS** | `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, `@aws-sdk/client-ses` |
| **Documentação OpenAPI** | `swagger-jsdoc` (`^6.3.0`), `swagger-ui-react` (`^5.36.0`) |

### Modelagem Prisma / PostgreSQL

Definida em [`prisma/schema.prisma`](prisma/schema.prisma):

- **`Admin`**: `id` (UUID), `username` (único), `name`, `role`, `password` (hash Argon2), `profilePictureKey`, relações `posts` e `sessions`.
- **`Session`**: `id` (UUID), `adminId` (FK com `onDelete: Cascade`), `expiresAt` (expiração de 7 dias).
- **`Post`**: `id` (autoincrement), `title`, `content` (HTML), `miniatureKey`, `authorId` (FK), `published` (boolean), `lastEditedAt`, relação `postContentImages`.
- **`PostContentImage`**: `imageKey` (PK), `postId` (FK com `onDelete: Cascade`) — rastreia imagens incorporadas ao conteúdo HTML do post para limpeza automática no S3 ao editar/excluir.
- **`Headline`**: `id` (autoincrement), `title`, `description`, `miniatureKey`, `publishingDate`, `url` — alimenta a seção **Quark na Mídia**.

### Autenticação e Sessões

1. `POST /api/login` verifica o hash Argon2 da senha e cria um registro `Session` no PostgreSQL válido por 7 dias.
2. O ID e a expiração da sessão são assinados em um JWT `HS256` (`jose`) com `SESSION_SECRET` e armazenados no cookie **`session`** (`httpOnly: true`, `secure: true`, `sameSite: "lax"`, `path: "/"`).
3. As rotas protegidas utilizam `adminAuthApiMiddleware` (`lib/auth.ts`), enquanto `GET /api/blog/posts` utiliza `protectUnpublishedPosts` (permitindo acesso público apenas quando `published=true`).
4. As sessões expiradas são limpas automaticamente em `lib/session.ts`.

### Estratégia de Imagens (CDN vs. AWS S3)

- **Ativos institucionais da landing page (`lib/site-images.ts`):** resolve chaves estáticas (logos, parceiros, banners) para o CDN `https://cdn.plataformaquark.com/public-assets/site/<arquivo>`, mantendo cópias de referência em `public/`.
- **Mídias dinâmicas do CMS (`lib/images.ts` + `/api/images` + `/api/images/raw/[key]`):** uploads em Base64 validados via `file-type` (JPEG, PNG, WEBP ou GIF até 10 MB) são enviados ao bucket `S3_BUCKET_NAME`. Miniaturas usam URLs pré-assinadas com validade de 24h (`GET /api/images?key=...`), e imagens incorporadas no HTML dos posts são servidas via `/api/images/raw/{key}`.

### Módulos Internos (`lib/`)

| Arquivo | Responsabilidade |
| :--- | :--- |
| `lib/admin.ts` | CRUD de administradores, busca de perfil e gerenciamento de foto no S3. |
| `lib/auth.ts` | Middlewares `adminAuthApiMiddleware`, `protectUnpublishedPosts` e `restrictAccessMiddleware`. |
| `lib/change-password.ts` | Verificação de senha atual via Argon2 e atualização de senha. |
| `lib/change-username.ts` | Alteração de username com checagem de conflito e senha. |
| `lib/definitions.ts` | Tipos TypeScript compartilhados (`Post`, `Headline`). |
| `lib/email.ts` | Envio de e-mails HTML do formulário de contato via AWS SES (`CONTACT_RECIPIENT_ADDRESS`). |
| `lib/errors.ts` | Classes de erro de domínio (autenticação, validação, S3, SES). |
| `lib/images.ts` | Operações no Amazon S3 (`getImage`, `getImageBlob`, `uploadImage`, `moveImage`, `deleteImage`). |
| `lib/login.ts` / `lib/logout.ts` | Fluxos de login (Argon2 + criação de sessão) e logout. |
| `lib/posts.ts` | CRUD de postagens do Blog, extração de imagens Base64 via `JSDOM` e sincronização com S3. |
| `lib/prisma.ts` | Singleton do `PrismaClient`. |
| `lib/quark-na-midia.ts` | CRUD de manchetes (`Headline`) e sincronização de miniaturas no S3. |
| `lib/rate-limiter.ts` | Rate limiting em memória com `LRUCache` (`max: 1000`, `ttl: 60s`). |
| `lib/responses.ts` | Classe `ConventionalResponse` padronizando respostas JSON/204. |
| `lib/s3.ts` / `lib/ses.ts` | Singletons dos clientes AWS S3 e AWS SES. |
| `lib/session.ts` | Criação, leitura, validação JWT e remoção de sessões no PostgreSQL. |
| `lib/site-images.ts` | Mapeamento de URLs estáticas do CDN da Quark. |
| `lib/swagger.ts` | Definição OpenAPI 3.0.3 e schemas consolidados pelo `swagger-jsdoc`. |
| `lib/utils.ts` | Gerador de chaves únicas (`generateUniqueFilename`) para objetos no S3. |

---

## Estrutura de Diretórios

```text
quark-website/
├── app/
│   ├── admin/
│   │   ├── blog/
│   │   │   ├── page.jsx                       # Listagem de posts do blog
│   │   │   └── posts/
│   │   │       ├── [id]/page.jsx              # Edição de post
│   │   │       └── novo/page.jsx              # Novo post (Slate)
│   │   ├── logout/page.jsx                    # Logout do painel
│   │   ├── meu-perfil/
│   │   │   ├── page.jsx                       # Edição de perfil
│   │   │   ├── alterar-senha/page.jsx         # Alteração de senha
│   │   │   └── alterar-username/page.jsx      # Alteração de username
│   │   ├── novo/page.jsx                      # Cadastro de novo admin
│   │   ├── quark-na-midia/
│   │   │   ├── page.jsx                       # Gestão de manchetes
│   │   │   ├── novo/page.jsx                  # Nova manchete
│   │   │   └── editar/[id]/page.tsx           # Edição de manchete
│   │   ├── layout.jsx                         # Guard de sessão autenticada
│   │   └── page.jsx                           # Redirecionamento para /admin/quark-na-midia
│   ├── api/
│   │   ├── admin/
│   │   │   ├── route.ts                       # GET, POST, PUT, DELETE, OPTIONS
│   │   │   ├── schema.ts
│   │   │   ├── change-password/               # PATCH, OPTIONS
│   │   │   └── change-username/               # PATCH, OPTIONS
│   │   ├── blog/posts/                        # GET, POST, PUT, PATCH, DELETE, OPTIONS
│   │   ├── docs/route.ts                      # GET /api/docs (OpenAPI 3.0.3 JSON)
│   │   ├── fale-conosco/                      # POST, OPTIONS (AWS SES + rate limiter)
│   │   ├── images/
│   │   │   ├── route.ts                       # GET, POST, PUT, DELETE, OPTIONS (S3)
│   │   │   ├── schema.ts
│   │   │   └── raw/[key]/route.ts             # GET bytes brutos da imagem
│   │   ├── login/                             # POST, OPTIONS
│   │   ├── logout/                            # POST, OPTIONS
│   │   └── quark-na-midia/                    # GET, POST, PUT, PATCH, DELETE, OPTIONS
│   ├── api-docs/page.tsx                      # Interface Swagger UI (/api-docs)
│   ├── login/                                 # Tela de login (/login)
│   ├── layout.jsx                             # Layout raiz
│   ├── page.jsx                               # Landing page principal
│   └── styles.css                             # Estilos globais
├── components/
│   ├── admin/                                 # Componentes do painel (Blog, QuarkNaMidia, TextEditor, Login, etc.)
│   ├── blog/                                  # Seção Quark na Mídia da landing page
│   ├── conquistas/                            # Métricas e botão de contato
│   ├── depoimentos/                           # Vídeo e carrossel de depoimentos
│   ├── diferenciais/                          # Diferenciais Quark
│   ├── home/                                  # Hero inicial
│   ├── inscricao/                             # Modal "Fale com a gente"
│   ├── menu/                                  # Navegação principal
│   ├── patrocinio/                            # Clientes e parceiros
│   ├── perguntas/                             # FAQ em acordeão
│   ├── slide/                                 # Carrossel reutilizável
│   └── swagger/                               # Wrapper Client Component do Swagger UI
├── lib/                                       # Regras de negócio, Prisma, Auth, S3, SES, Swagger
├── prisma/
│   └── schema.prisma                          # Schema PostgreSQL / Prisma ORM
├── public/                                    # Imagens de referência e logotipos de parceiros
├── package.json
└── README.md
```

---

## Documentação da API e Swagger

Toda a API está documentada com anotações `@swagger` no padrão **OpenAPI 3.0.3**:

- **Swagger UI interativo:** [`/api-docs`](http://localhost:3000/api-docs)
- **Especificação OpenAPI 3.0.3 (JSON):** [`/api/docs`](http://localhost:3000/api/docs)

### Resumo dos 11 Endpoints

| Grupo | Rota | Métodos | Autenticação | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| **Autenticação** | `/api/login` | `POST`, `OPTIONS` | Pública | Valida credenciais com Argon2 e emite cookie `session` (JWT). |
| **Autenticação** | `/api/logout` | `POST`, `OPTIONS` | Cookie `session` | Remove a sessão no PostgreSQL e apaga o cookie. |
| **Administradores** | `/api/admin` | `GET`, `POST`, `PUT`, `DELETE`, `OPTIONS` | Cookie `session` | Consulta, cria, atualiza e remove contas administrativas e suas fotos no S3. |
| **Administradores** | `/api/admin/change-password` | `PATCH`, `OPTIONS` | Cookie `session` | Altera a senha do administrador autenticado validando a senha atual. |
| **Administradores** | `/api/admin/change-username` | `PATCH`, `OPTIONS` | Cookie `session` | Altera o username validando senha atual e unicidade. |
| **Blog** | `/api/blog/posts` | `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS` | `GET` público apenas para `published=true`; demais operações requerem cookie `session` | CRUD completo de postagens em HTML com sincronização automática de imagens Base64 embutidas no S3. |
| **Quark na Mídia** | `/api/quark-na-midia` | `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS` | `GET` público; escrita requer cookie `session` | CRUD das manchetes exibidas na landing page com upload/remoção de miniaturas no S3. |
| **Imagens** | `/api/images` | `GET`, `POST`, `PUT`, `DELETE`, `OPTIONS` | `GET` público; escrita requer cookie `session` | Gera URLs pré-assinadas (24h) e gerencia upload/movimentação/remoção de imagens no S3 (máx. 10 MB). |
| **Imagens** | `/api/images/raw/{key}` | `GET` | Pública | Entrega os bytes brutos da imagem armazenada no S3 (usado nas tags `<img>` do blog). |
| **Contato** | `/api/fale-conosco` | `POST`, `OPTIONS` | Pública (rate limit: 1 req/min/IP) | Valida dados do formulário institucional com Zod e envia e-mail HTML via AWS SES. |
| **Documentação** | `/api/docs` | `GET` | Pública | Retorna a especificação OpenAPI 3.0.3 completa em JSON (pré-renderizada estaticamente no build). |

---

## Configuração e Execução Local

### Pré-requisitos

- **Node.js** (v20+) e **npm**
- **PostgreSQL** em execução
- **Bucket Amazon S3** e **Amazon SES** configurados na AWS

### Passo a Passo

1. Clone o repositório:

```bash
git clone https://github.com/caiomta/quark.git
cd quark
```

2. Instale as dependências (o script `postinstall` executa `prisma generate` automaticamente):

```bash
npm install
```

3. Crie um arquivo `.env` na raiz do projeto:

```env
DATABASE_URL="postgresql://usuario:senha@localhost:5432/quark?schema=public"
SESSION_SECRET="uma-chave-secreta-longa-e-aleatoria"
S3_BUCKET_NAME="nome-do-seu-bucket-s3"
CONTACT_RECIPIENT_ADDRESS="comercial@escolahappen.com.br"
AWS_REGION="us-east-1"
AWS_ACCESS_KEY_ID="sua_access_key_id"
AWS_SECRET_ACCESS_KEY="sua_secret_access_key"
```

### Variáveis de Ambiente

| Variável | Obrigatória | Descrição |
| :--- | :--- | :--- |
| `DATABASE_URL` | Sim | String de conexão PostgreSQL utilizada pelo Prisma ORM. |
| `SESSION_SECRET` | Sim | Segredo usado pelo `jose` para assinar e verificar os tokens JWT de sessão (`HS256`). |
| `S3_BUCKET_NAME` | Sim | Nome do bucket Amazon S3 onde são armazenadas fotos de perfil, miniaturas e imagens do blog. |
| `CONTACT_RECIPIENT_ADDRESS` | Sim | E-mail destinatário das mensagens enviadas pelo formulário `POST /api/fale-conosco`. |
| `AWS_REGION` | Sim | Região AWS para os clientes `@aws-sdk/client-s3` e `@aws-sdk/client-ses`. |
| `AWS_ACCESS_KEY_ID` | Sim (fora de IAM Role) | Chave de acesso AWS com permissões de S3 e SES. |
| `AWS_SECRET_ACCESS_KEY` | Sim (fora de IAM Role) | Segredo da chave de acesso AWS. |

4. Sincronize o schema do Prisma com o banco PostgreSQL:

```bash
npx prisma db push
```

5. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

6. Acesse:
   - **Landing Page:** `http://localhost:3000`
   - **Painel Admin / Login:** `http://localhost:3000/login`
   - **Swagger UI:** `http://localhost:3000/api-docs`
   - **OpenAPI JSON:** `http://localhost:3000/api/docs`

### Bootstrap do Primeiro Administrador

Como o cadastro de administradores (`POST /api/admin`) é protegido por sessão:

1. Ao inicializar um banco PostgreSQL vazio pela primeira vez, comente temporariamente a checagem `if (!(await isAdminAuthenticated()))` em `adminAuthApiMiddleware` (`lib/auth.ts`).
2. Envie uma requisição `POST /api/admin` criando o primeiro administrador:

```bash
curl -X POST http://localhost:3000/api/admin \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Administrador Inicial",
    "role": "Admin",
    "username": "admin.quark",
    "password": "SenhaForte@2024",
    "passwordConfirmation": "SenhaForte@2024"
  }'
```

3. Restaure imediatamente a checagem de autenticação em `lib/auth.ts` antes de subir o servidor em produção e faça login em `/login`.

> **Nota sobre cookies em `localhost`:** `lib/session.ts` define `secure: true` no cookie `session`. Navegadores modernos aceitam cookies `Secure` em `http://localhost` (contexto seguro), ou acesse via HTTPS em produção.

---

## Deploy em Produção (AWS Elastic Beanstalk)

1. Gere o build local para validação:

```bash
npm install
npm run build
```

2. Certifique-se de que `node_modules` está listado em `.ebignore`.
3. Inicialize e implante no Elastic Beanstalk:

```bash
aws configure
eb init
eb create
eb deploy
```

4. Configure todas as variáveis de ambiente (`DATABASE_URL`, `SESSION_SECRET`, `S3_BUCKET_NAME`, `CONTACT_RECIPIENT_ADDRESS`, `AWS_REGION` e credenciais/IAM Role AWS) no ambiente do Elastic Beanstalk e execute `npx prisma db push` contra o banco de produção.

---

## Créditos

Projeto desenvolvido em **2024** durante o **Programa MedioTec da FACEPE** (Fundação de Amparo à Ciência e Tecnologia do Estado de Pernambuco), que associou a **ETE Porto Digital** à **Plataforma Quark**.

- **Caio Tenório** — Arquitetura Back-end, APIs REST, Autenticação/Sessões, Prisma ORM, AWS S3/SES, Swagger/OpenAPI e recuperação do painel completo ([GitHub](https://github.com/caiomta) / [LinkedIn](https://linkedin.com/in/caiotdearaujo))
- **Gabriel Vedova** — Desenvolvimento Front-end, Landing Page e Componentes de Interface ([GitHub](https://github.com/gabrielvedova) / [LinkedIn](https://linkedin.com/in/gabrielvedova))
