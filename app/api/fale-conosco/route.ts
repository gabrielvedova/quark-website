import { ConventionalResponse } from "@/lib/responses";
import { PostSchema } from "./schema";
import { sendContactEmail } from "@/lib/email";
import { EmailSendingError } from "@/lib/errors";
import { isRateLimited } from "@/lib/rate-limiter";

const ANSWER_LIMIT_PER_MINUTE = 1;

/**
 * @swagger
 * /api/fale-conosco:
 *   options:
 *     tags:
 *       - Contato
 *     summary: Consulta os métodos HTTP suportados pelo endpoint de contato
 *     description: "Retorna a lista de métodos aceitos pela rota `/api/fale-conosco`."
 *     responses:
 *       "200":
 *         description: Métodos HTTP suportados retornados com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/OptionsResponse"
 */
export const OPTIONS = async () => {
  return ConventionalResponse.ok({ data: { methods: ["POST"] } });
};

/**
 * @swagger
 * /api/fale-conosco:
 *   post:
 *     tags:
 *       - Contato
 *     summary: Envia uma solicitação de contato institucional
 *     description: "Valida os dados do formulário com Zod, aplica limite de taxa de 1 requisição por minuto por IP (header `x-forwarded-for`, via `LRUCache`) e envia um e-mail HTML ao destinatário configurado em `CONTACT_RECIPIENT_ADDRESS` utilizando Amazon SES."
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ContactRequest"
 *           example:
 *             name: "Maria Silva"
 *             email: "maria.silva@instituicao.edu.br"
 *             phoneNumber: "(81) 99999-8888"
 *             institution: "ETE Porto Digital"
 *             reason: "Interesse em contratar a Plataforma Quark para nossos estudantes."
 *     responses:
 *       "200":
 *         description: Informações enviadas com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/SuccessMessageResponse"
 *       "400":
 *         description: Erro de validação nos campos enviados.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ValidationErrorResponse"
 *       "429":
 *         description: "Limite de requisições excedido — máximo de 1 requisição por minuto por IP."
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 *             example:
 *               message: "Muitas requisições."
 *       "500":
 *         description: Erro interno no envio do e-mail via AWS SES ou falha inesperada.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 *             examples:
 *               sesError:
 *                 summary: Falha no envio via Amazon SES
 *                 value:
 *                   message: "Ocorreu um erro no envio do email."
 *               unexpectedError:
 *                 summary: Erro interno genérico
 *                 value:
 *                   message: "Ocorreu um erro."
 */
export const POST = async (request: Request) => {
  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";

  if (isRateLimited(clientIp, ANSWER_LIMIT_PER_MINUTE)) {
    return ConventionalResponse.tooManyRequests();
  }

  const body = await request.json();
  const validatedBody = PostSchema.safeParse(body);

  if (!validatedBody.success) {
    return ConventionalResponse.badRequest({
      error: validatedBody.error.flatten().fieldErrors,
    });
  }

  try {
    await sendContactEmail(validatedBody.data);
    return ConventionalResponse.ok({
      message: "Informações enviadas com sucesso.",
    });
  } catch (error) {
    if (error instanceof EmailSendingError) {
      return ConventionalResponse.internalServerError({
        message: "Ocorreu um erro no envio do email.",
      });
    }

    return ConventionalResponse.internalServerError();
  }
};
