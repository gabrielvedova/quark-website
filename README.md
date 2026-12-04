# Plataforma Quark — Landing Page

Landing page oficial da **Plataforma Quark**, uma plataforma educacional focada no ensino e desenvolvimento de **habilidades comportamentais (*soft skills*)** para jovens, com o objetivo de ampliar a empregabilidade e preparar estudantes para o mercado de trabalho por meio de *microlearning*, gamificação, certificação por trilhas e conteúdos apoiados por IA Generativa.

> **Contexto Institucional:** Este projeto foi desenvolvido em **2024** durante o **Programa MedioTec da FACEPE** (Fundação de Amparo à Ciência e Tecnologia do Estado de Pernambuco), iniciativa que associou a **ETE Porto Digital** à **Plataforma Quark**.

---

## Links Oficiais da Plataforma Quark

- **Website:** [plataformaquark.com](https://plataformaquark.com)
- **Google Play Store (Android):** [Quark no Google Play](https://play.google.com/store/apps/details?id=br.com.eduquark)
- **Apple App Store (iOS):** [Quark na App Store](https://apps.apple.com/br/app/quark/id1610958564)
- **Contato Comercial:** `comercial@escolahappen.com.br`

---

## Sumário

- [Visão Geral e Seções da Landing Page](#visão-geral-e-seções-da-landing-page)
- [Arquitetura e Tecnologias Utilizadas](#arquitetura-e-tecnologias-utilizadas)
- [Módulos Internos (`lib/`)](#módulos-internos-lib)
- [Estrutura de Diretórios](#estrutura-de-diretórios)
- [Documentação da API e Swagger](#documentação-da-api-e-swagger)
- [Configuração e Execução Local](#configuração-e-execução-local)
- [Deploy em Produção (AWS Elastic Beanstalk)](#deploy-em-produção-aws-elastic-beanstalk)
- [Créditos e Contexto do Projeto](#créditos-e-contexto-do-projeto)

---

## Visão Geral e Seções da Landing Page

A página principal (`app/page.jsx`) organiza a jornada do visitante em seções sequenciais, todas com responsividade para desktop e dispositivos móveis:

| Seção / Componente | Arquivo | Âncora | Descrição |
| :--- | :--- | :--- | :--- |
| **Menu de Navegação** | `components/menu/Menu.jsx` | `#menu` | Barra de navegação fixa/responsiva com menu hambúrguer para mobile e *smooth scroll* que compensa automaticamente a altura da barra superior ao navegar pelas âncoras. |
| **Hero / Quem Somos** | `components/home/Home.jsx` | `#QuemSomos` | Apresentação da proposta de valor (*"Melhorando a empregabilidade de jovens através do desenvolvimento de habilidades comportamentais"*), botões oficiais para **Google Play** e **App Store**, além de carrossel de telas do aplicativo. |
| **Diferenciais Quark** | `components/diferenciais/Diferenciais.jsx` | `#Diferenciais` | Destaca os três pilares da plataforma: **Metodologia** (*microlearning*, gamificação e múltiplos formatos), **Certificados** (emitidos ao concluir cada trilha) e **IA Generativa** (personalização de conteúdo). |
| **Depoimentos** | `components/depoimentos/Depoimentos.jsx` | `#Depoimentos` | Player incorporado do YouTube com vídeo institucional e carrossel responsivo (`react-slick`) exibindo relatos de estudantes de instituições parceiras (Embarque Digital, ETEMAC, ADS, SI). |
| **Perguntas Frequentes** | `components/perguntas/Perguntas.jsx` | — | Seção *"Dúvidas?"* em formato de acordeão interativo respondendo como contratar a Quark, público indicado e canais de contato. |
| **Quark em Números** | `components/conquistas/Conquistas.jsx` | — | Painel de métricas de impacto (**+60 municípios**, **+40.000 alunos**, **+60.000 certificados** e **+120.000 horas consumidas**), carrossel visual e botão **"Fale com a gente"** que abre o modal de contato. |
| **Formulário de Contato** | `components/inscricao/Enrollment.jsx` | — | Modal acionado pelo botão CTA de contato. Possui validação client-side nos campos (`Nome`, `Telefone` com máscara automática `(XX) XXXX-XXXX` / `(XX) 9XXXX-XXXX`, `E-mail`, `Instituição` e `Motivo`), controle de submissão e integração `POST /api/fale-conosco`. |
| **Quark na Mídia** | `components/blog/Blog.jsx` | `#Blog` | Carrossel de cards clicáveis com matérias, cases e reconhecimentos na mídia (Bom Dia PE, UNICAP, TOP 100 Brasil, Distrito e Amcham). |
| **Clientes e Parceiros** | `components/patrocinio/Patrocinio.jsx` | `#Clientes` | Grade com logotipos de clientes e parceiros institucionais (CESAR, Embarque Digital, Governo de Pernambuco, IFPE, IFSertãoPE, IJCPM, Porto Digital, Rede Cidadã, Sebrae PE, Senac, SOFTEX e UNINOVO), carregados dinamicamente a partir das chaves `parceiros/*` em `lib/images.ts`. |
| **Carrossel Reutilizável** | `components/slide/Slide.jsx` | — | Wrapper de `react-slick` com *autoplay* e destaque de slide central, reutilizado em `Home` e `Conquistas`. |

---

## Arquitetura e Tecnologias Utilizadas

A aplicação utiliza o **Next.js App Router** combinando componentes React (`JSX`) no front-end e Route Handlers em **TypeScript** no back-end, sem necessidade de banco de dados relacional.

### Stack Principal

| Categoria | Tecnologia / Biblioteca | Versão | Finalidade |
| :--- | :--- | :--- | :--- |
| **Framework Full-stack** | Next.js (App Router) | `^15.0.0` | Renderização SSR/SSG, roteamento de páginas e API Route Handlers. |
| **Biblioteca de UI** | React / React DOM | `^18.2.0` / `^18.3.1` | Construção da interface modular e interatividade no cliente. |
| **Linguagem** | TypeScript / JavaScript | `^5` | Tipagem estática nas rotas da API, utilitários `lib/` e configuração. |
| **Validação de Dados** | Zod | `^3.23.8` | Validação rigorosa do payload de contato em `POST /api/fale-conosco`. |
| **Envio de E-mails** | `@aws-sdk/client-ses` | `^3.709.0` | Integração com Amazon Simple Email Service (AWS SES) para envio das solicitações de contato. |
| **Rate Limiting** | `lru-cache` | `^11.0.2` | Controle de taxa em memória por endereço IP nas chamadas da API. |
| **Carrosséis e Ícones** | `react-slick`, `slick-carousel`, `react-icons` | `^0.30.2`, `^1.8.1`, `^5.3.0` | Carrosséis responsivos e iconografia da interface. |
| **Estilização** | CSS Modules + CSS Global + Tailwind CSS | `^3.4.1` | Estilização isolada por componente e estilos globais. |
| **Documentação de API** | `swagger-jsdoc`, `swagger-ui-react` | `^6.3.0`, `^5.36.0` | Geração da especificação OpenAPI 3.0.3 e interface interativa Swagger UI. |
| **Qualidade de Código** | ESLint + `eslint-config-next` + Prettier | `^9.17.0` / `15.0.1` | Padronização sintática e verificação estática. |

### Estratégia de Imagens e Ativos

- Os arquivos originais de imagens estão armazenados em `public/` (incluindo subpasta `public/parceiros/`) como referência local.
- Em tempo de execução, `lib/images.ts` resolve cada chave de imagem para o CDN oficial da plataforma:
  `https://cdn.plataformaquark.com/public-assets/site/<arquivo>`.

---

## Módulos Internos (`lib/`)

| Arquivo | Responsabilidade |
| :--- | :--- |
| `lib/email.ts` | Monta o corpo HTML e dispara o e-mail de solicitação de contato via `SendEmailCommand` do Amazon SES para `process.env.CONTACT_RECIPIENT_ADDRESS`, lançando `EmailSendingError` em caso de falha. |
| `lib/ses.ts` | Cria e reutiliza um singleton do cliente `SES` (`@aws-sdk/client-ses`) em `globalThis` fora do ambiente de produção. |
| `lib/rate-limiter.ts` | Instancia um `LRUCache<string, number>` (`max: 1000` entradas, `ttl: 60_000` ms) e expõe `isRateLimited(key, limit)` para limitar requisições por IP. |
| `lib/responses.ts` | Define a classe `ConventionalResponse` (estendendo `Response`), padronizando retornos JSON (`200`, `201`, `204`, `400`, `401`, `404`, `409`, `429`, `500`) nos formatos `{ data }`, `{ message }` ou `{ error }`. |
| `lib/errors.ts` | Catálogo de classes de erro customizadas da aplicação (como `EmailSendingError`). |
| `lib/images.ts` | Mapeamento tipado de todas as chaves de mídia (banners, números, parceiros e matérias) e função `getImageUrl(imageKey)`. |
| `lib/swagger.ts` | Configuração central da especificação **OpenAPI 3.0.3** com `swagger-jsdoc`, lendo as anotações `@swagger` em `app/api/**/*.ts`. |

---

## Estrutura de Diretórios

```text
quark-website/
├── app/
│   ├── api/
│   │   ├── docs/
│   │   │   └── route.ts             # GET /api/docs — Especificação OpenAPI 3.0.3 (JSON)
│   │   └── fale-conosco/
│   │       ├── route.ts             # POST e OPTIONS /api/fale-conosco (anotada com @swagger)
│   │       └── schema.ts            # Schema de validação Zod (PostSchema)
│   ├── api-docs/
│   │   └── page.tsx                 # Página interativa do Swagger UI (/api-docs)
│   ├── layout.jsx                   # Layout raiz (pt-br, favicon e metadados)
│   ├── page.jsx                     # Landing page principal agregando todas as seções
│   └── styles.css                   # Estilos globais e rodapé
├── components/
│   ├── blog/                        # Seção "Quark na mídia"
│   ├── conquistas/                  # Seção "Quark em Números" e gatilho do modal de contato
│   ├── depoimentos/                 # Vídeo YouTube + carrossel de depoimentos
│   ├── diferenciais/                # Seção de metodologia, certificados e IA generativa
│   ├── home/                        # Hero inicial, lojas de aplicativos e carrossel
│   ├── inscricao/                   # Modal "Fale com a gente" integrado à API
│   ├── menu/                        # Barra de navegação responsiva com smooth scroll
│   ├── patrocinio/                  # Grade de clientes e parceiros institucionais
│   ├── perguntas/                   # Acordeão de dúvidas frequentes (FAQ)
│   ├── slide/                       # Carrossel genérico reutilizável (react-slick)
│   └── swagger/                     # Wrapper Client Component do Swagger UI
├── lib/
│   ├── email.ts                     # Envio de e-mails via AWS SES
│   ├── errors.ts                    # Classes de erro customizadas
│   ├── images.ts                    # Mapeamento e resolução de URLs do CDN
│   ├── rate-limiter.ts              # Rate limiter em memória com LRUCache
│   ├── responses.ts                 # Respostas HTTP padronizadas (ConventionalResponse)
│   ├── ses.ts                       # Singleton do cliente AWS SES
│   └── swagger.ts                   # Construtor da especificação OpenAPI 3.0.3
├── public/                          # Imagens estáticas e logotipos de parceiros
├── .eslintrc.json                   # Configuração do ESLint
├── .prettierrc                      # Configuração do Prettier
├── next.config.ts                   # Configuração do Next.js
├── postcss.config.mjs               # Configuração do PostCSS
├── tailwind.config.ts               # Configuração do Tailwind CSS
├── tsconfig.json                    # Configuração do TypeScript
├── package.json                     # Dependências e scripts NPM
└── README.md                        # Documentação do projeto
```

---

## Documentação da API e Swagger

A API possui documentação interativa no padrão **OpenAPI 3.0.3** gerada automaticamente a partir das anotações `@swagger` nas rotas em `app/api/**/*.ts`:

- **Swagger UI (interface interativa):** [`/api-docs`](http://localhost:3000/api-docs)
- **Especificação OpenAPI 3.0.3 (JSON):** [`/api/docs`](http://localhost:3000/api/docs)

### Endpoints Disponíveis

#### 1. `POST /api/fale-conosco`

Recebe os dados do formulário institucional *"Fale com a gente"*, valida com **Zod** (`app/api/fale-conosco/schema.ts`), aplica **rate limiting** e envia um e-mail HTML via **Amazon SES** para o endereço definido em `CONTACT_RECIPIENT_ADDRESS`.

- **Rate limiting:** Máximo de **1 requisição por minuto por IP** (extraído do cabeçalho `x-forwarded-for`; fallback `"unknown"`), controlado em memória por `LRUCache` (`max: 1000`, `ttl: 60s`).

##### Corpo da Requisição (`application/json`)

| Campo | Tipo | Obrigatório | Regras de Validação (`PostSchema`) |
| :--- | :--- | :--- | :--- |
| `name` | `string` | Sim | Entre `3` e `100` caracteres; apenas letras (incluindo acentos) e espaços (`^[A-Za-zÀ-ÿ\u0100-\u017F\s]+$`). |
| `email` | `string` | Sim | Formato de e-mail válido. |
| `phoneNumber` | `string` | Sim | Padrão brasileiro `(XX) XXXX-XXXX` ou `(XX) 9XXXX-XXXX` (`^\(\d{2}\)\s9?\d{4}-\d{4}$`). |
| `institution` | `string` | Sim | Entre `3` e `200` caracteres. |
| `reason` | `string` | Não | Texto livre opcional descrevendo o motivo do contato. |

##### Exemplo de Requisição (`curl`)

```bash
curl -X POST http://localhost:3000/api/fale-conosco \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Maria Silva",
    "email": "maria.silva@instituicao.edu.br",
    "phoneNumber": "(81) 99999-8888",
    "institution": "ETE Porto Digital",
    "reason": "Interesse em contratar a Plataforma Quark para nossos estudantes."
  }'
```

##### Respostas

- **`200 OK`** — E-mail enviado com sucesso:

```json
{
  "message": "Informações enviadas com sucesso."
}
```

- **`400 Bad Request`** — Erro de validação em um ou mais campos (`flattened.fieldErrors`):

```json
{
  "error": {
    "name": ["Nome deve ter pelo menos 3 caracteres."],
    "email": ["Insira um e-mail válido."],
    "phoneNumber": [
      "O número de telefone deve seguir o padrão (XX) XXXX-XXXX or (XX) 9XXXX-XXXX."
    ],
    "institution": ["Instituição deve ter pelo menos 3 caracteres."]
  }
}
```

- **`429 Too Many Requests`** — IP excedeu o limite de 1 requisição por minuto:

```json
{
  "message": "Muitas requisições."
}
```

- **`500 Internal Server Error`** — Falha no Amazon SES (`EmailSendingError`) ou erro interno inesperado:

```json
{
  "message": "Ocorreu um erro no envio do email."
}
```

---

#### 2. `OPTIONS /api/fale-conosco`

Retorna os métodos HTTP suportados pelo recurso `/api/fale-conosco`.

- **`200 OK`:**

```json
{
  "data": {
    "methods": ["POST"]
  }
}
```

---

#### 3. `GET /api/docs`

Retorna o documento OpenAPI 3.0.3 completo em JSON consumido pelo Swagger UI em `/api-docs`. Durante o `next build`, esta rota é pré-renderizada estaticamente (`export const dynamic = "force-static"`) para garantir que o arquivo JSON completo esteja disponível mesmo em ambientes *serverless* sem acesso aos fontes `.ts`.

---

## Configuração e Execução Local

### Pré-requisitos

- **Node.js** (recomendado v20+)
- **npm** (ou outro gerenciador compatível)
- **Conta AWS com Amazon SES** configurado (para testar efetivamente o disparo de e-mails da rota `/api/fale-conosco`)

### Passo a Passo

1. Clone o repositório:

```bash
git clone https://github.com/gabrielvedova/quark-website.git
cd quark-website
```

2. Instale as dependências:

```bash
npm install
```

3. Crie um arquivo `.env` na raiz do projeto com as variáveis necessárias:

```env
CONTACT_RECIPIENT_ADDRESS=comercial@escolahappen.com.br
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=sua_access_key_id
AWS_SECRET_ACCESS_KEY=sua_secret_access_key
```

### Variáveis de Ambiente

| Variável | Obrigatória | Descrição |
| :--- | :--- | :--- |
| `CONTACT_RECIPIENT_ADDRESS` | Sim (para envio de contato) | Endereço de e-mail que receberá as solicitações enviadas pelo formulário *"Fale com a gente"*. |
| `AWS_REGION` | Sim (em uso do SES) | Região AWS utilizada pelo `@aws-sdk/client-ses`. |
| `AWS_ACCESS_KEY_ID` | Sim (fora de IAM Role) | Chave de acesso AWS com permissão `ses:SendEmail` (consumida automaticamente pela cadeia padrão do AWS SDK). |
| `AWS_SECRET_ACCESS_KEY` | Sim (fora de IAM Role) | Segredo da chave de acesso AWS (consumido automaticamente pela cadeia padrão do AWS SDK). |

> **Observação sobre o Amazon SES:** Caso a conta AWS esteja no modo *Sandbox* do SES, tanto o endereço de destino (`CONTACT_RECIPIENT_ADDRESS`) quanto o endereço remetente (`Source`) informado na requisição precisam estar verificados no Amazon SES.

4. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

5. Acesse no navegador:
   - **Landing Page:** `http://localhost:3000`
   - **Swagger UI:** `http://localhost:3000/api-docs`
   - **OpenAPI JSON:** `http://localhost:3000/api/docs`

### Scripts Disponíveis

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Inicia o servidor de desenvolvimento Next.js com hot-reload. |
| `npm run build` | Gera o build de produção otimizado (incluindo pré-renderização do `/api/docs`). |
| `npm run start` | Sobe o servidor Next.js em modo de produção a partir do build gerado. |
| `npm run lint` | Executa a verificação estática com ESLint (`next lint`). |

---

## Deploy em Produção (AWS Elastic Beanstalk)

Para publicar a aplicação no **AWS Elastic Beanstalk**, certifique-se de ter **AWS CLI** e **EB CLI** instalados e configurados:

1. Instale as dependências e gere o build de validação local:

```bash
npm install
npm run build
```

2. Garanta que `node_modules` não seja enviado no pacote criando `.ebignore` (caso aplicável):

```text
node_modules
```

3. Inicialize e publique o ambiente com o EB CLI:

```bash
aws configure
eb init
eb create
eb deploy
```

4. Configure no painel ou via CLI do Elastic Beanstalk as variáveis de ambiente de produção:
   - `CONTACT_RECIPIENT_ADDRESS`
   - `AWS_REGION` (e credenciais `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY`, caso não utilize uma IAM Instance Profile com permissão de envio no SES)

---

## Créditos e Contexto do Projeto

Este projeto foi desenvolvido no ano de **2024** durante o **Programa MedioTec da FACEPE** (Fundação de Amparo à Ciência e Tecnologia do Estado de Pernambuco), que associou a **ETE Porto Digital** à **Plataforma Quark**.

- **Caio Tenório** — Desenvolvimento e arquitetura do projeto ([GitHub](https://github.com/caiomatenorio) / [LinkedIn](https://linkedin.com/in/caiotdearaujo))
- **Gabriel Vedova** — Desenvolvimento e arquitetura do projeto ([GitHub](https://github.com/gabrielvedova) / [LinkedIn](https://linkedin.com/in/gabrielvedova))
