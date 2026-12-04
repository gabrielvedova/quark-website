import {
  FileDeletionError,
  FileNotFoundError,
  FileUploadError,
  NotFoundError,
  UnauthorizedError,
  UsernameInUseError,
  PasswordMismatchError,
} from "@/lib/errors";
import { ConventionalResponse } from "@/lib/responses";
import { adminAuthApiMiddleware } from "@/lib/auth";
import {
  createAdmin,
  deleteAccount,
  getAdminInfo,
  updateAdminInfo,
} from "@/lib/admin";
import { PostSchema, PutSchema } from "./schema";

/**
 * @swagger
 * /api/admin:
 *   options:
 *     tags:
 *       - Administradores
 *     summary: Consulta os métodos HTTP suportados pelo endpoint de administradores
 *     responses:
 *       "200":
 *         description: Métodos HTTP suportados retornados com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/OptionsResponse"
 */
export const OPTIONS = async () => {
  return ConventionalResponse.ok({
    data: { methods: ["GET", "POST", "PUT", "DELETE"] },
  });
};

/**
 * @swagger
 * /api/admin:
 *   get:
 *     tags:
 *       - Administradores
 *     summary: Obtém os dados do perfil do administrador autenticado
 *     security:
 *       - sessionCookie: []
 *     responses:
 *       "200":
 *         description: Perfil administrativo retornado com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/AdminProfileResponse"
 *       "401":
 *         description: Não autorizado.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 *       "404":
 *         description: Perfil ou foto de perfil não encontrada.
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
export const GET = adminAuthApiMiddleware(async (request: Request) => {
  const requestMetadata = { origin: new URL(request.url).origin };

  try {
    const admin = await getAdminInfo(requestMetadata);
    return ConventionalResponse.ok({ data: { admin } });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return ConventionalResponse.unauthorized();
    }

    if (error instanceof NotFoundError) {
      return ConventionalResponse.notFound({
        message: "Perfil não encontrado",
      });
    }

    if (error instanceof FileNotFoundError) {
      return ConventionalResponse.notFound({
        message: "Foto de perfil não encontrada",
      });
    }

    return ConventionalResponse.internalServerError();
  }
});

/**
 * @swagger
 * /api/admin:
 *   post:
 *     tags:
 *       - Administradores
 *     summary: Cria um novo perfil de administrador
 *     description: "Requer sessão administrativa autenticada, valida força de senha e foto de perfil Base64 (enviada ao S3) e armazena o hash Argon2."
 *     security:
 *       - sessionCookie: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/AdminCreateRequest"
 *     responses:
 *       "201":
 *         description: Administrador criado com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/SuccessMessageResponse"
 *             example:
 *               message: "Admin criado com sucesso."
 *       "400":
 *         description: Erro de validação ou senhas não coincidentes.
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
 *       "409":
 *         description: Nome de usuário já em uso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ValidationErrorResponse"
 *       "500":
 *         description: Erro interno ou falha no upload da imagem.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 */
export const POST = adminAuthApiMiddleware(async (request: Request) => {
  const requestMetadata = { origin: new URL(request.url).origin };

  const body = await request.json();
  const validatedBody = await PostSchema.safeParseAsync(body);

  if (!validatedBody.success) {
    return ConventionalResponse.badRequest({
      error: validatedBody.error.flatten().fieldErrors,
    });
  }

  try {
    await createAdmin(validatedBody.data, requestMetadata);
    return ConventionalResponse.created({
      message: "Admin criado com sucesso.",
    });
  } catch (error) {
    if (error instanceof PasswordMismatchError) {
      return ConventionalResponse.badRequest({
        error: { passwordConfirmation: ["As senhas não coincidem."] },
      });
    }

    if (error instanceof UsernameInUseError) {
      return ConventionalResponse.conflict({
        error: { email: ["Nome de usuário já em uso"] },
      });
    }

    if (error instanceof FileUploadError) {
      return ConventionalResponse.internalServerError({
        message: error.message,
      });
    }

    return ConventionalResponse.internalServerError();
  }
});

/**
 * @swagger
 * /api/admin:
 *   put:
 *     tags:
 *       - Administradores
 *     summary: Atualiza informações do perfil do administrador autenticado
 *     security:
 *       - sessionCookie: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/AdminUpdateRequest"
 *     responses:
 *       "200":
 *         description: Informações alteradas com sucesso.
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
 *       "401":
 *         description: Não autorizado.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 *       "404":
 *         description: Perfil ou foto antiga não encontrada.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 *       "500":
 *         description: Erro ao manipular imagem no S3 ou erro interno.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 */
export const PUT = adminAuthApiMiddleware(async (request: Request) => {
  const requestMetadata = { origin: new URL(request.url).origin };

  const body = await request.json();
  const validatedBody = await PutSchema.safeParseAsync(body);

  if (!validatedBody.success) {
    return ConventionalResponse.badRequest({
      error: validatedBody.error.flatten().fieldErrors,
    });
  }

  try {
    await updateAdminInfo(validatedBody.data, requestMetadata);
    return ConventionalResponse.ok({
      message: "Informações alteradas com sucesso.",
    });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return ConventionalResponse.unauthorized();
    }

    if (error instanceof NotFoundError) {
      return ConventionalResponse.notFound({
        message: "Perfil não encontrado",
      });
    }

    if (error instanceof FileNotFoundError) {
      return ConventionalResponse.notFound({
        message: "Foto de perfil antiga não encontrada",
      });
    }

    if (error instanceof FileDeletionError) {
      return ConventionalResponse.internalServerError({
        message: error.message,
      });
    }

    if (error instanceof FileUploadError) {
      return ConventionalResponse.internalServerError({
        message: error.message,
      });
    }

    return ConventionalResponse.internalServerError();
  }
});

/**
 * @swagger
 * /api/admin:
 *   delete:
 *     tags:
 *       - Administradores
 *     summary: Exclui a conta do administrador autenticado
 *     description: Remove o administrador, suas sessões e sua foto de perfil personalizada no S3.
 *     security:
 *       - sessionCookie: []
 *     responses:
 *       "204":
 *         description: Conta excluída com sucesso.
 *       "401":
 *         description: Não autorizado.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 *       "404":
 *         description: Foto de perfil não encontrada durante a exclusão.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 *       "500":
 *         description: Erro ao deletar imagem no S3 ou erro interno.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 */
export const DELETE = adminAuthApiMiddleware(async (request: Request) => {
  const requestMetadata = { origin: new URL(request.url).origin };

  try {
    await deleteAccount(requestMetadata);
    return ConventionalResponse.noContent();
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return ConventionalResponse.unauthorized();
    }

    if (error instanceof FileNotFoundError) {
      return ConventionalResponse.notFound({
        message: "Foto de perfil não encontrada durante a exclusão do perfil.",
      });
    }

    if (error instanceof FileDeletionError) {
      return ConventionalResponse.internalServerError({
        message: error.message,
      });
    }

    return ConventionalResponse.internalServerError();
  }
});
