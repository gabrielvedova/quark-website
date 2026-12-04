import {
  createHeadline,
  deleteHeadline,
  getHeadline,
  updateHeadline,
} from "@/lib/quark-na-midia";
import {
  convertGetParams,
  DeleteSchema,
  GetParamsSchema,
  PostSchema,
  PutSchema,
} from "./schema";
import {
  FileDeletionError,
  FileNotFoundError,
  FileUploadError,
  NotFoundError,
} from "@/lib/errors";
import { ConventionalResponse } from "@/lib/responses";
import { adminAuthApiMiddleware } from "@/lib/auth";

/**
 * @swagger
 * /api/quark-na-midia:
 *   options:
 *     tags:
 *       - Quark na Mídia
 *     summary: Consulta os métodos HTTP suportados pelo endpoint Quark na Mídia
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
 * /api/quark-na-midia:
 *   get:
 *     tags:
 *       - Quark na Mídia
 *     summary: Lista ou busca manchetes da seção Quark na Mídia
 *     description: Endpoint público que retorna as manchetes ordenadas da mais recente para a mais antiga, com URLs pré-assinadas do S3 para cada miniatura.
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: integer
 *         description: Filtra por identificador numérico da manchete.
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Termo de busca em título, descrição ou URL.
 *     responses:
 *       "200":
 *         description: Lista de manchetes retornada com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/HeadlineListResponse"
 *       "400":
 *         description: Parâmetros de consulta inválidos.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ValidationErrorResponse"
 *       "404":
 *         description: Miniatura da manchete não encontrada.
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
export const GET = async (request: Request) => {
  const { searchParams, origin } = new URL(request.url);
  const requestMetadata = { origin };
  const paramsObject = Object.fromEntries(searchParams);
  const validatedParams = GetParamsSchema.safeParse(paramsObject);

  if (!validatedParams.success) {
    return ConventionalResponse.badRequest({
      error: validatedParams.error.flatten(),
    });
  }

  const params = convertGetParams(validatedParams.data);

  try {
    const data = await getHeadline(params, requestMetadata);
    return ConventionalResponse.ok({ data });
  } catch (error) {
    if (error instanceof FileNotFoundError) {
      return ConventionalResponse.notFound({
        message: "Miniatura da manchete não encontrada.",
      });
    }

    return ConventionalResponse.internalServerError(
      error instanceof Error ? { message: error.message } : undefined
    );
  }
};

/**
 * @swagger
 * /api/quark-na-midia:
 *   post:
 *     tags:
 *       - Quark na Mídia
 *     summary: Cria uma nova manchete na seção Quark na Mídia
 *     security:
 *       - sessionCookie: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/HeadlineCreateRequest"
 *     responses:
 *       "201":
 *         description: Manchete criada com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/CreatedIdResponse"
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
 *       "500":
 *         description: Erro no upload da miniatura ou falha interna.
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
      error: validatedBody.error.flatten(),
    });
  }

  try {
    const id = await createHeadline(validatedBody.data, requestMetadata);
    return ConventionalResponse.created({ data: { id } });
  } catch (error) {
    if (error instanceof FileUploadError) {
      return ConventionalResponse.internalServerError({
        message: "Ocorreu um erro ao fazer o upload da miniatura.",
      });
    }

    return ConventionalResponse.internalServerError();
  }
});

/**
 * @swagger
 * /api/quark-na-midia:
 *   put:
 *     tags:
 *       - Quark na Mídia
 *     summary: Atualiza uma manchete existente
 *     description: Atualiza os dados da manchete e substitui a miniatura no S3 se uma nova imagem for enviada. Também aceito via PATCH.
 *     security:
 *       - sessionCookie: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/HeadlineUpdateRequest"
 *     responses:
 *       "204":
 *         description: Manchete atualizada com sucesso.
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
 *         description: Manchete ou miniatura antiga não encontrada.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 *       "500":
 *         description: Erro ao manipular imagem no S3 ou falha interna.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 *   patch:
 *     tags:
 *       - Quark na Mídia
 *     summary: Atualiza parcialmente uma manchete (alias de PUT)
 *     security:
 *       - sessionCookie: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/HeadlineUpdateRequest"
 *     responses:
 *       "204":
 *         description: Manchete atualizada com sucesso.
 *       "400":
 *         description: Erro de validação.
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
 *         description: Manchete não encontrada.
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
export const PUT = adminAuthApiMiddleware(async (request: Request) => {
  const requestMetadata = { origin: new URL(request.url).origin };

  const body = await request.json();
  const validatedBody = await PutSchema.safeParseAsync(body);

  if (!validatedBody.success) {
    return ConventionalResponse.badRequest({
      error: validatedBody.error.flatten(),
    });
  }

  try {
    await updateHeadline(validatedBody.data, requestMetadata);
    return ConventionalResponse.noContent();
  } catch (error) {
    if (error instanceof NotFoundError) {
      return ConventionalResponse.notFound({
        message: "Manchete não encontrada",
      });
    }

    if (error instanceof FileNotFoundError) {
      return ConventionalResponse.notFound({
        message: "Miniatura antiga não encontrada.",
      });
    }

    if (error instanceof FileDeletionError) {
      return ConventionalResponse.internalServerError({
        message: "Ocorreu um erro ao deletar a miniatura antiga.",
      });
    }

    if (error instanceof FileUploadError) {
      return ConventionalResponse.internalServerError({
        message: "Ocorreu um erro ao fazer upload da imagem.",
      });
    }

    return ConventionalResponse.internalServerError(
      error instanceof Error ? { message: error.message } : undefined
    );
  }
});

export const PATCH = PUT;

/**
 * @swagger
 * /api/quark-na-midia:
 *   delete:
 *     tags:
 *       - Quark na Mídia
 *     summary: Remove uma manchete e sua miniatura do S3
 *     security:
 *       - sessionCookie: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/DeleteByIdRequest"
 *     responses:
 *       "204":
 *         description: Manchete removida com sucesso.
 *       "400":
 *         description: Erro de validação no identificador enviado.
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
 *         description: Manchete ou miniatura não encontrada.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 *       "500":
 *         description: Erro ao deletar miniatura ou falha interna.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 */
export const DELETE = adminAuthApiMiddleware(async (request: Request) => {
  const requestMetadata = { origin: new URL(request.url).origin };

  const body = await request.json();
  const validatedBody = DeleteSchema.safeParse(body);

  if (!validatedBody.success) {
    return ConventionalResponse.badRequest({
      error: validatedBody.error.flatten(),
    });
  }

  try {
    await deleteHeadline(validatedBody.data, requestMetadata);
    return ConventionalResponse.noContent();
  } catch (error) {
    if (error instanceof NotFoundError) {
      return ConventionalResponse.notFound({
        message: "Manchete não encontrada.",
      });
    }

    if (error instanceof FileNotFoundError) {
      return ConventionalResponse.notFound({
        message: "Miniatura da manchete não encontrada.",
      });
    }

    if (error instanceof FileDeletionError) {
      return ConventionalResponse.internalServerError({
        message: "Ocorreu um erro ao deletar a miniatura da manchete.",
      });
    }

    return ConventionalResponse.internalServerError();
  }
});
