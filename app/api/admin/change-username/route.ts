import { updateUsername } from "@/lib/change-username";
import { PatchSchema } from "./schema";
import {
  UsernameInUseError,
  UsernameMismatchError,
  IncorrectPasswordError,
  NotFoundError,
  UnauthorizedError,
} from "@/lib/errors";
import { ConventionalResponse } from "@/lib/responses";
import { adminAuthApiMiddleware } from "@/lib/auth";

/**
 * @swagger
 * /api/admin/change-username:
 *   options:
 *     tags:
 *       - Administradores
 *     summary: Consulta os métodos HTTP suportados para alteração de username
 *     responses:
 *       "200":
 *         description: Métodos HTTP suportados retornados com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/OptionsResponse"
 */
export const OPTIONS = async () => {
  return ConventionalResponse.ok({ data: { methods: ["PATCH"] } });
};

/**
 * @swagger
 * /api/admin/change-username:
 *   patch:
 *     tags:
 *       - Administradores
 *     summary: Altera o nome de usuário do administrador autenticado
 *     description: Verifica a senha atual, valida o novo username e sua confirmação e atualiza o registro no PostgreSQL.
 *     security:
 *       - sessionCookie: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ChangeUsernameRequest"
 *     responses:
 *       "200":
 *         description: Nome de usuário alterado com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/SuccessMessageResponse"
 *       "400":
 *         description: Erro de validação, senha incorreta ou usernames divergentes.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ValidationErrorResponse"
 *       "401":
 *         description: Não autorizado.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 *       "404":
 *         description: Usuário não encontrado.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 *       "409":
 *         description: Nome de usuário já em uso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ValidationErrorResponse"
 *       "500":
 *         description: Erro interno do servidor.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 */
export const PATCH = adminAuthApiMiddleware(async (request: Request) => {
  const body = await request.json();
  const validatedBody = PatchSchema.safeParse(body);

  if (!validatedBody.success) {
    return ConventionalResponse.badRequest({
      error: validatedBody.error.flatten().fieldErrors,
    });
  }

  try {
    await updateUsername(validatedBody.data);
    return ConventionalResponse.ok({ message: "Email alterado com sucesso." });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return ConventionalResponse.unauthorized();
    }

    if (error instanceof NotFoundError) {
      return ConventionalResponse.notFound({
        message: "Usuário não encontrado",
      });
    }

    if (error instanceof IncorrectPasswordError) {
      return ConventionalResponse.badRequest({
        error: { password: ["Senha incorreta."] },
      });
    }

    if (error instanceof UsernameMismatchError) {
      return ConventionalResponse.badRequest({
        error: { newEmailConfirmation: ["Os emails não coincidem."] },
      });
    }

    if (error instanceof UsernameInUseError) {
      return ConventionalResponse.conflict({
        error: { newEmail: ["Email já em uso"] },
      });
    }

    return ConventionalResponse.internalServerError();
  }
});
