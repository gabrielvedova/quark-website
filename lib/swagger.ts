import path from "path";
import swaggerJsdoc, { type Options } from "swagger-jsdoc";

const swaggerOptions: Options = {
  apis: [path.join(process.cwd(), "app/api/**/*.ts")],
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Plataforma Quark — API Completa",
      version: "1.0.0",
      description:
        "Documentação OpenAPI 3.0.3 da API completa da Plataforma Quark (Landing Page, Painel Administrativo, CMS do Blog, gerenciamento de notícias Quark na Mídia, armazenamento de imagens no AWS S3, autenticação por sessão JWT em PostgreSQL e envio de e-mails de contato via AWS SES). Projeto desenvolvido em 2024 durante o Programa MedioTec da FACEPE (Fundação de Amparo à Ciência e Tecnologia do Estado de Pernambuco), que associou a ETE Porto Digital à Plataforma Quark. Créditos: Caio Tenório e Gabriel Vedova.",
      contact: {
        name: "Plataforma Quark (Caio Tenório & Gabriel Vedova)",
        url: "https://github.com/caiomta/quark",
        email: "comercial@escolahappen.com.br",
      },
    },
    servers: [
      {
        url: "/",
        description: "Servidor da aplicação",
      },
    ],
    tags: [
      {
        name: "Autenticação",
        description: "Login e encerramento de sessão administrativa (cookie JWT)",
      },
      {
        name: "Administradores",
        description:
          "Gerenciamento de perfis administrativos, alteração de senha e nome de usuário",
      },
      {
        name: "Blog",
        description: "CRUD de postagens do Blog (CMS com suporte a rascunhos)",
      },
      {
        name: "Quark na Mídia",
        description:
          "CRUD de manchetes e notícias exibidas na seção Quark na Mídia",
      },
      {
        name: "Imagens",
        description:
          "Gerenciamento e entrega de imagens armazenadas no Amazon S3",
      },
      {
        name: "Contato",
        description: "Envio de solicitações de contato institucional via AWS SES",
      },
      {
        name: "Documentação",
        description: "Especificação OpenAPI da API",
      },
    ],
    components: {
      securitySchemes: {
        sessionCookie: {
          type: "apiKey",
          in: "cookie",
          name: "session",
          description:
            "Cookie JWT (HS256, httpOnly, secure, sameSite=lax) emitido por POST /api/login.",
        },
      },
      schemas: {
        LoginRequest: {
          type: "object",
          required: ["username", "password"],
          properties: {
            username: {
              type: "string",
              minLength: 1,
              maxLength: 128,
              description: "Nome de usuário do administrador.",
              example: "caio.admin",
            },
            password: {
              type: "string",
              minLength: 1,
              maxLength: 128,
              format: "password",
              description: "Senha do administrador.",
              example: "SenhaForte@2024",
            },
          },
        },
        AdminProfile: {
          type: "object",
          required: ["id", "name", "role", "profilePictureUrl"],
          properties: {
            id: {
              type: "string",
              format: "uuid",
              example: "b5e4c2a1-7e90-4a12-9b34-1234567890ab",
            },
            name: {
              type: "string",
              example: "Caio Tenório",
            },
            role: {
              type: "string",
              example: "Desenvolvedor Back-end",
            },
            profilePictureUrl: {
              type: "string",
              format: "uri",
              description: "URL pré-assinada do S3 para a foto de perfil.",
              example: "https://s3.amazonaws.com/bucket/avatar.png",
            },
          },
        },
        AdminProfileResponse: {
          type: "object",
          required: ["data"],
          properties: {
            data: {
              type: "object",
              required: ["admin"],
              properties: {
                admin: {
                  $ref: "#/components/schemas/AdminProfile",
                },
              },
            },
          },
        },
        AdminCreateRequest: {
          type: "object",
          required: [
            "name",
            "role",
            "username",
            "password",
            "passwordConfirmation",
          ],
          properties: {
            name: {
              type: "string",
              minLength: 3,
              maxLength: 50,
              pattern: "^[A-Za-zÀ-ÿ\\u0100-\\u017F\\s]+$",
              example: "Gabriel Vedova",
            },
            role: {
              type: "string",
              maxLength: 50,
              example: "Desenvolvedor Front-end",
            },
            username: {
              type: "string",
              minLength: 4,
              maxLength: 32,
              pattern: "^[A-Za-z\\d_.]+$",
              example: "gabriel.vedova",
            },
            password: {
              type: "string",
              minLength: 8,
              maxLength: 128,
              format: "password",
              description:
                "Deve conter minúscula, maiúscula, dígito e caractere especial (!@#$%&*-=).",
              example: "SenhaForte@2024",
            },
            passwordConfirmation: {
              type: "string",
              format: "password",
              example: "SenhaForte@2024",
            },
            profilePictureFile: {
              type: "string",
              format: "byte",
              description:
                "Imagem JPEG, PNG, WEBP ou GIF em Base64 (opcional, até 10MB).",
            },
          },
        },
        AdminUpdateRequest: {
          type: "object",
          properties: {
            name: {
              type: "string",
              minLength: 3,
              maxLength: 100,
              pattern: "^[A-Za-zÀ-ÿ\\u0100-\\u017F\\s]+$",
              example: "Caio Tenório",
            },
            role: {
              type: "string",
              maxLength: 50,
              example: "Tech Lead",
            },
            profilePictureFile: {
              type: "string",
              format: "byte",
              description:
                "Nova foto de perfil em Base64 (JPEG, PNG, WEBP ou GIF, até 10MB).",
            },
          },
        },
        ChangePasswordRequest: {
          type: "object",
          required: ["password", "newPassword", "newPasswordConfirmation"],
          properties: {
            password: {
              type: "string",
              format: "password",
              description: "Senha atual.",
              example: "SenhaAtual@2024",
            },
            newPassword: {
              type: "string",
              minLength: 8,
              maxLength: 128,
              format: "password",
              description:
                "Nova senha (minúscula, maiúscula, dígito e especial !@#$%&*-=).",
              example: "NovaSenha@2024",
            },
            newPasswordConfirmation: {
              type: "string",
              format: "password",
              example: "NovaSenha@2024",
            },
          },
        },
        ChangeUsernameRequest: {
          type: "object",
          required: ["password", "newUsername", "newUsernameConfirmation"],
          properties: {
            password: {
              type: "string",
              format: "password",
              example: "SenhaAtual@2024",
            },
            newUsername: {
              type: "string",
              minLength: 4,
              maxLength: 32,
              pattern: "^[A-Za-z\\d_.]+$",
              example: "caio.novo",
            },
            newUsernameConfirmation: {
              type: "string",
              example: "caio.novo",
            },
          },
        },
        BlogPost: {
          type: "object",
          required: [
            "id",
            "title",
            "content",
            "miniatureUrl",
            "authorId",
            "author",
            "published",
            "lastEditedAt",
          ],
          properties: {
            id: {
              type: "integer",
              example: 1,
            },
            title: {
              type: "string",
              example: "Desenvolvimento de Soft Skills na Juventude",
            },
            content: {
              type: "string",
              description: "Conteúdo HTML da postagem.",
              example: "<p>Conteúdo completo da postagem em HTML.</p>",
            },
            miniatureUrl: {
              type: "string",
              format: "uri",
              example: "https://s3.amazonaws.com/bucket/miniature.png",
            },
            authorId: {
              type: "string",
              format: "uuid",
              example: "b5e4c2a1-7e90-4a12-9b34-1234567890ab",
            },
            author: {
              $ref: "#/components/schemas/AdminProfile",
            },
            published: {
              type: "boolean",
              example: true,
            },
            lastEditedAt: {
              type: "string",
              format: "date-time",
              example: "2024-11-20T15:30:00.000Z",
            },
          },
        },
        BlogPostListResponse: {
          type: "object",
          required: ["data"],
          properties: {
            data: {
              type: "array",
              items: {
                $ref: "#/components/schemas/BlogPost",
              },
            },
          },
        },
        BlogPostCreateRequest: {
          type: "object",
          required: ["title", "content", "miniatureFile"],
          properties: {
            title: {
              type: "string",
              minLength: 1,
              maxLength: 255,
              example: "O impacto da comunicação assertiva no primeiro emprego",
            },
            content: {
              type: "string",
              description:
                "Conteúdo HTML válido (iniciando com `<` e terminando com `>`). Imagens base64 embutidas em `<img>` são enviadas automaticamente ao S3.",
              example: "<p>A comunicação assertiva é essencial...</p>",
            },
            miniatureFile: {
              type: "string",
              format: "byte",
              description:
                "Imagem de capa em Base64 (JPEG, PNG, WEBP ou GIF, até 10MB).",
            },
            published: {
              type: "boolean",
              default: false,
              example: true,
            },
          },
        },
        BlogPostUpdateRequest: {
          type: "object",
          required: ["id"],
          properties: {
            id: {
              type: "integer",
              example: 1,
            },
            title: {
              type: "string",
              maxLength: 255,
              example: "Título atualizado do artigo",
            },
            content: {
              type: "string",
              example: "<p>Conteúdo atualizado.</p>",
            },
            miniatureFile: {
              type: "string",
              format: "byte",
              description:
                "Nova miniatura em Base64 (JPEG, PNG, WEBP ou GIF, até 10MB).",
            },
            published: {
              type: "boolean",
              example: true,
            },
          },
        },
        Headline: {
          type: "object",
          required: [
            "id",
            "title",
            "description",
            "miniatureUrl",
            "publishingDate",
            "url",
          ],
          properties: {
            id: {
              type: "integer",
              example: 1,
            },
            title: {
              type: "string",
              example: "Quark - Série Educação do Bom Dia PE",
            },
            description: {
              type: "string",
              example: "Case de sucesso com a UNICAP",
            },
            miniatureUrl: {
              type: "string",
              format: "uri",
              example: "https://s3.amazonaws.com/bucket/headline.png",
            },
            publishingDate: {
              type: "string",
              format: "date-time",
              example: "2024-10-15T00:00:00.000Z",
            },
            url: {
              type: "string",
              format: "uri",
              example: "https://www.escolahappen.com.br/post/quark-bom-dia-pe",
            },
          },
        },
        HeadlineListResponse: {
          type: "object",
          required: ["data"],
          properties: {
            data: {
              type: "array",
              items: {
                $ref: "#/components/schemas/Headline",
              },
            },
          },
        },
        HeadlineCreateRequest: {
          type: "object",
          required: [
            "title",
            "description",
            "miniatureFile",
            "publishingDate",
            "url",
          ],
          properties: {
            title: {
              type: "string",
              minLength: 1,
              maxLength: 255,
              example: "Quark no Programa MedioTec da FACEPE",
            },
            description: {
              type: "string",
              minLength: 1,
              maxLength: 511,
              example: "Parceria entre ETE Porto Digital e Plataforma Quark.",
            },
            miniatureFile: {
              type: "string",
              format: "byte",
              description:
                "Miniatura em Base64 (JPEG, PNG, WEBP ou GIF, até 10MB).",
            },
            publishingDate: {
              type: "string",
              pattern: "^\\d{4}-\\d{2}-\\d{2}$",
              example: "2024-11-15",
            },
            url: {
              type: "string",
              format: "uri",
              example: "https://plataformaquark.com/midia/mediotec",
            },
          },
        },
        HeadlineUpdateRequest: {
          type: "object",
          required: ["id"],
          properties: {
            id: {
              type: "integer",
              example: 1,
            },
            title: {
              type: "string",
              minLength: 1,
              maxLength: 255,
              example: "Título atualizado da manchete",
            },
            description: {
              type: "string",
              minLength: 1,
              maxLength: 255,
              example: "Descrição atualizada.",
            },
            miniatureFile: {
              type: "string",
              format: "byte",
              description: "Nova miniatura em Base64 (até 10MB).",
            },
            publishingDate: {
              type: "string",
              pattern: "^\\d{4}-\\d{2}-\\d{2}$",
              example: "2024-11-20",
            },
            url: {
              type: "string",
              format: "uri",
              example: "https://plataformaquark.com/midia/atualizada",
            },
          },
        },
        DeleteByIdRequest: {
          type: "object",
          required: ["id"],
          properties: {
            id: {
              type: "integer",
              example: 1,
            },
          },
        },
        ImageUploadRequest: {
          type: "object",
          required: ["key", "file"],
          properties: {
            key: {
              type: "string",
              minLength: 1,
              description: "Chave única do objeto no bucket S3.",
              example: "20241120T120000000Z-abc123",
            },
            file: {
              type: "string",
              format: "byte",
              description:
                "Conteúdo Base64 da imagem (JPEG, PNG, WEBP ou GIF, até 10MB).",
            },
          },
        },
        ImageMoveRequest: {
          type: "object",
          required: ["currentKey", "newKey"],
          properties: {
            currentKey: {
              type: "string",
              minLength: 1,
              example: "chave-antiga.png",
            },
            newKey: {
              type: "string",
              minLength: 1,
              example: "chave-nova.png",
            },
          },
        },
        ImageDeleteRequest: {
          type: "object",
          required: ["key"],
          properties: {
            key: {
              type: "string",
              minLength: 1,
              example: "20241120T120000000Z-abc123",
            },
          },
        },
        ImageUrlResponse: {
          type: "object",
          required: ["data"],
          properties: {
            data: {
              type: "object",
              required: ["url"],
              properties: {
                url: {
                  type: "string",
                  format: "uri",
                  description: "URL pré-assinada do Amazon S3 (expira em 24h).",
                  example: "https://s3.amazonaws.com/bucket/objeto?X-Amz-...",
                },
              },
            },
          },
        },
        ContactRequest: {
          type: "object",
          required: ["name", "email", "phoneNumber", "institution"],
          properties: {
            name: {
              type: "string",
              minLength: 3,
              maxLength: 100,
              pattern: "^[A-Za-zÀ-ÿ\\u0100-\\u017F\\s]+$",
              description:
                "Nome completo do solicitante (apenas letras e espaços, entre 3 e 100 caracteres).",
              example: "Maria Silva",
            },
            email: {
              type: "string",
              format: "email",
              description: "Endereço de e-mail válido do solicitante.",
              example: "maria.silva@instituicao.edu.br",
            },
            phoneNumber: {
              type: "string",
              pattern: "^\\(\\d{2}\\)\\s9?\\d{4}-\\d{4}$",
              description:
                "Telefone brasileiro no formato (XX) XXXX-XXXX ou (XX) 9XXXX-XXXX.",
              example: "(81) 99999-8888",
            },
            institution: {
              type: "string",
              minLength: 3,
              maxLength: 200,
              description:
                "Nome da instituição representada (entre 3 e 200 caracteres).",
              example: "ETE Porto Digital",
            },
            reason: {
              type: "string",
              description: "Motivo do contato ou inscrição (campo opcional).",
              example:
                "Interesse em contratar a Plataforma Quark para nossos estudantes.",
            },
          },
        },
        SuccessMessageResponse: {
          type: "object",
          required: ["message"],
          properties: {
            message: {
              type: "string",
              description: "Mensagem de confirmação da operação.",
              example: "Operação realizada com sucesso.",
            },
          },
        },
        CreatedIdResponse: {
          type: "object",
          required: ["data"],
          properties: {
            data: {
              type: "object",
              required: ["id"],
              properties: {
                id: {
                  type: "integer",
                  description: "Identificador do registro recém-criado.",
                  example: 1,
                },
              },
            },
          },
        },
        OptionsResponse: {
          type: "object",
          required: ["data"],
          properties: {
            data: {
              type: "object",
              required: ["methods"],
              properties: {
                methods: {
                  type: "array",
                  items: {
                    type: "string",
                  },
                  description: "Lista de métodos HTTP suportados pelo recurso.",
                  example: ["GET", "POST"],
                },
              },
            },
          },
        },
        ValidationErrorResponse: {
          type: "object",
          required: ["error"],
          properties: {
            error: {
              type: "object",
              description:
                "Mapa de erros de validação (formato Zod flatten().fieldErrors ou flatten()).",
              additionalProperties: true,
              example: {
                title: ["Insira um título."],
              },
            },
          },
        },
        ErrorMessageResponse: {
          type: "object",
          required: ["message"],
          properties: {
            message: {
              type: "string",
              description: "Descrição textual do erro ocorrido.",
              example: "Não autorizado.",
            },
          },
        },
      },
    },
  },
};

/**
 * Gera a especificação OpenAPI 3.0.3 consolidada a partir das anotações JSDoc das rotas de API.
 */
export function getApiDocs(): Record<string, unknown> {
  return swaggerJsdoc(swaggerOptions) as Record<string, unknown>;
}
