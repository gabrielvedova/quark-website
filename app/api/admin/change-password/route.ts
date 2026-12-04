import { updatePassword } from "@/lib/change-password";
import { PatchSchema } from "./schema";
import {
  IncorrectPasswordError,
  NotFoundError,
  PasswordMismatchError,
  UnauthorizedError,
} from "@/lib/errors";
import { ConventionalResponse } from "@/lib/responses";
import { adminAuthApiMiddleware } from "@/lib/auth";

/**
 * @swagger
 * /api/admin/change-password:
 *   options:
 *     tags:
 *       - Administradores
 *     summary: Consulta os métodos HTTP suportados para alteração de senha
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
 * /api/admin/change-password:
 *   patch:
 *     tags:
 *       - Administradores
 *     summary: Altera a senha do administrador autenticado
 *     description: Verifica a senha atual via Argon2, valida a nova senha e sua confirmação e atualiza o hash no PostgreSQL.
 *     security:
 *       - sessionCookie: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ChangePasswordRequest"
 *     responses:
 *       "200":
 *         description: Senha alterada com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/SuccessMessageResponse"
 *             example:
 *               message: "Senha alterada com sucesso."
 *       "400":
 *         description: Erro de validação, senha atual incorreta ou senhas novas divergentes.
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
    await updatePassword(validatedBody.data);
    return ConventionalResponse.ok({ message: "Senha alterada com sucesso." });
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

    if (error instanceof PasswordMismatchError) {
      return ConventionalResponse.badRequest({
        error: { newPasswordConfirmation: ["As senhas não coincidem."] },
      });
    }

    return ConventionalResponse.internalServerError();
  }
});
