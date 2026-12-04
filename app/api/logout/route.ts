import { adminAuthApiMiddleware } from "@/lib/auth";
import { UnauthorizedError } from "@/lib/errors";
import logout from "@/lib/logout";
import { ConventionalResponse } from "@/lib/responses";

/**
 * @swagger
 * /api/logout:
 *   options:
 *     tags:
 *       - Autenticação
 *     summary: Consulta os métodos HTTP suportados pelo endpoint de logout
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
 * /api/logout:
 *   post:
 *     tags:
 *       - Autenticação
 *     summary: Encerra a sessão do administrador autenticado
 *     description: "Remove o registro da sessão ativa no PostgreSQL e apaga o cookie `session`."
 *     security:
 *       - sessionCookie: []
 *     responses:
 *       "204":
 *         description: Logout efetuado com sucesso (sem corpo de resposta).
 *       "401":
 *         description: Sessão ausente ou inválida.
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
export const POST = adminAuthApiMiddleware(async (request: Request) => {
  try {
    await logout();
    return ConventionalResponse.noContent();
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return ConventionalResponse.unauthorized();
    }
    return ConventionalResponse.internalServerError();
  }
});
