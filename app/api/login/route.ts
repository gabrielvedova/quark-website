import login from "@/lib/login";
import { PostSchema } from "./schema";
import { IncorrectUsernameOrPasswordError } from "@/lib/errors";
import { ConventionalResponse } from "@/lib/responses";

/**
 * @swagger
 * /api/login:
 *   options:
 *     tags:
 *       - Autenticação
 *     summary: Consulta os métodos HTTP suportados pelo endpoint de login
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
 * /api/login:
 *   post:
 *     tags:
 *       - Autenticação
 *     summary: Autentica um administrador e cria sessão JWT em cookie
 *     description: "Valida username e senha com Zod e Argon2, registra uma sessão com validade de 7 dias no PostgreSQL e define o cookie `session` (HS256, httpOnly, secure, sameSite=lax)."
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/LoginRequest"
 *     responses:
 *       "200":
 *         description: Login efetuado com sucesso (cookie `session` definido via Set-Cookie).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/SuccessMessageResponse"
 *             example:
 *               message: "Login efetuado com sucesso."
 *       "400":
 *         description: Erro de validação nos campos enviados.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ValidationErrorResponse"
 *       "401":
 *         description: Nome de usuário ou senha incorretos.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 *             example:
 *               message: "Nome de usuário ou senha incorretos."
 *       "500":
 *         description: Erro interno do servidor.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 */
export const POST = async (request: Request) => {
  const body = await request.json();
  const validatedBody = PostSchema.safeParse(body);

  if (!validatedBody.success) {
    return ConventionalResponse.badRequest({
      error: validatedBody.error.flatten().fieldErrors,
    });
  }

  try {
    await login(validatedBody.data);
    return ConventionalResponse.ok({ message: "Login efetuado com sucesso." });
  } catch (error) {
    if (error instanceof IncorrectUsernameOrPasswordError) {
      return ConventionalResponse.unauthorized({
        message: "Nome de usuário ou senha incorretos.",
      });
    }

    return ConventionalResponse.internalServerError();
  }
};
