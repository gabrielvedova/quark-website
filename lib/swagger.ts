import path from "path";
import swaggerJsdoc, { type Options } from "swagger-jsdoc";

const swaggerOptions: Options = {
  apis: [path.join(process.cwd(), "app/api/**/*.ts")],
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Plataforma Quark — API",
      version: "1.0.0",
      description:
        "Documentação OpenAPI da API da landing page da Plataforma Quark, plataforma educacional voltada ao desenvolvimento de habilidades comportamentais (soft skills) para jovens. Projeto desenvolvido em 2024 durante o Programa MedioTec da FACEPE (Fundação de Amparo à Ciência e Tecnologia do Estado de Pernambuco), que associou a ETE Porto Digital à Plataforma Quark. Créditos: Caio Tenório e Gabriel Vedova.",
      contact: {
        name: "Plataforma Quark",
        url: "https://plataformaquark.com",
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
        name: "Contato",
        description:
          "Envio de solicitações de contato institucional via AWS SES",
      },
      {
        name: "Documentação",
        description: "Especificação OpenAPI da API",
      },
    ],
    components: {
      schemas: {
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
              example: "Informações enviadas com sucesso.",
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
                  example: ["POST"],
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
                "Mapa de erros de validação por campo (formato flatten().fieldErrors do Zod).",
              additionalProperties: {
                type: "array",
                items: {
                  type: "string",
                },
              },
              example: {
                name: ["Nome deve ter pelo menos 3 caracteres."],
                email: ["Insira um e-mail válido."],
                phoneNumber: [
                  "O número de telefone deve seguir o padrão (XX) XXXX-XXXX or (XX) 9XXXX-XXXX.",
                ],
                institution: [
                  "Instituição deve ter pelo menos 3 caracteres.",
                ],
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
              example: "Muitas requisições.",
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
