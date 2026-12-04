import { ConventionalResponse } from "@/lib/responses";
import { DeleteSchema, GetParamsSchema, PostSchema, PutSchema } from "./schema";
import { adminAuthApiMiddleware } from "@/lib/auth";
import { deleteImage, getImage, moveImage, uploadImage } from "@/lib/images";
import {
  FileDeletionError,
  FileKeyAlreadyInUseError,
  FileMovingError,
  FileNotFoundError,
  FileUploadError,
} from "@/lib/errors";

/**
 * @swagger
 * /api/images:
 *   options:
 *     tags:
 *       - Imagens
 *     summary: Consulta os métodos HTTP suportados pelo endpoint de imagens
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
 * /api/images:
 *   get:
 *     tags:
 *       - Imagens
 *     summary: Gera uma URL pré-assinada do Amazon S3 para uma chave de imagem
 *     parameters:
 *       - in: query
 *         name: key
 *         required: true
 *         schema:
 *           type: string
 *         description: Chave do objeto armazenado no bucket S3.
 *     responses:
 *       "200":
 *         description: URL pré-assinada gerada com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ImageUrlResponse"
 *       "400":
 *         description: Parâmetro `key` ausente ou inválido.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ValidationErrorResponse"
 *       "404":
 *         description: Imagem não encontrada no S3.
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
  const { searchParams } = new URL(request.url);
  const paramsObject = Object.fromEntries(searchParams);
  const validatedParams = GetParamsSchema.safeParse(paramsObject);

  if (!validatedParams.success) {
    return ConventionalResponse.badRequest({
      error: validatedParams.error.flatten().fieldErrors,
    });
  }

  try {
    const url = await getImage(validatedParams.data.key);
    return ConventionalResponse.ok({ data: { url } });
  } catch (error) {
    if (error instanceof FileNotFoundError) {
      return ConventionalResponse.notFound({
        message: "Imagem não encontrada",
      });
    }

    return ConventionalResponse.internalServerError();
  }
};

/**
 * @swagger
 * /api/images:
 *   post:
 *     tags:
 *       - Imagens
 *     summary: Faz upload de uma imagem Base64 para o Amazon S3
 *     security:
 *       - sessionCookie: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ImageUploadRequest"
 *     responses:
 *       "201":
 *         description: Imagem enviada com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/SuccessMessageResponse"
 *       "400":
 *         description: Arquivo inválido, formato não suportado ou maior que 10MB.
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
 *         description: Chave já utilizada no bucket S3.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ValidationErrorResponse"
 *       "500":
 *         description: Erro ao enviar imagem ao S3.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 */
export const POST = adminAuthApiMiddleware(async (request: Request) => {
  const body = await request.json();
  const validatedBody = await PostSchema.safeParseAsync(body);

  if (!validatedBody.success) {
    return ConventionalResponse.badRequest({
      error: validatedBody.error.flatten().fieldErrors,
    });
  }

  try {
    await uploadImage(validatedBody.data);
    return ConventionalResponse.created({
      message: "Imagem enviada com sucesso.",
    });
  } catch (error) {
    if (error instanceof FileKeyAlreadyInUseError) {
      return ConventionalResponse.conflict({
        error: {
          key: ["Chave já utilizada."],
        },
      });
    }

    if (error instanceof FileUploadError) {
      return ConventionalResponse.internalServerError({
        message: "Ocorreu um erro no upload da imagem.",
      });
    }

    return ConventionalResponse.internalServerError();
  }
});

/**
 * @swagger
 * /api/images:
 *   put:
 *     tags:
 *       - Imagens
 *     summary: Move ou renomeia uma imagem existente no Amazon S3
 *     security:
 *       - sessionCookie: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ImageMoveRequest"
 *     responses:
 *       "204":
 *         description: Imagem movida com sucesso.
 *       "400":
 *         description: Erro de validação nos parâmetros enviados.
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
 *         description: Imagem de origem não encontrada.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 *       "409":
 *         description: Nova chave já utilizada.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ValidationErrorResponse"
 *       "500":
 *         description: Erro ao copiar ou remover imagem no S3.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 */
export const PUT = adminAuthApiMiddleware(async (request: Request) => {
  const body = await request.json();
  const validatedBody = PutSchema.safeParse(body);

  if (!validatedBody.success) {
    return ConventionalResponse.badRequest({
      error: validatedBody.error.flatten().fieldErrors,
    });
  }

  try {
    await moveImage(validatedBody.data);
    return ConventionalResponse.noContent();
  } catch (error) {
    if (error instanceof FileNotFoundError) {
      return ConventionalResponse.notFound({
        message: "Imagem não encontrada.",
      });
    }

    if (error instanceof FileKeyAlreadyInUseError) {
      return ConventionalResponse.conflict({
        error: {
          newKey: ["Chave já utilizada."],
        },
      });
    }

    if (error instanceof FileMovingError) {
      return ConventionalResponse.internalServerError({
        message: "Ocorreu um erro ao mover a imagem.",
      });
    }

    if (error instanceof FileDeletionError) {
      return ConventionalResponse.internalServerError({
        message: "Ocorreu um erro ao deletar a imagem.",
      });
    }

    return ConventionalResponse.internalServerError();
  }
});

/**
 * @swagger
 * /api/images:
 *   delete:
 *     tags:
 *       - Imagens
 *     summary: Remove uma imagem do Amazon S3
 *     security:
 *       - sessionCookie: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ImageDeleteRequest"
 *     responses:
 *       "204":
 *         description: Imagem removida com sucesso.
 *       "400":
 *         description: Erro de validação na chave enviada.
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
 *         description: Imagem não encontrada.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 *       "500":
 *         description: Erro ao deletar imagem no S3.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 */
export const DELETE = adminAuthApiMiddleware(async (request: Request) => {
  const body = await request.json();
  const validatedBody = DeleteSchema.safeParse(body);

  if (!validatedBody.success) {
    return ConventionalResponse.badRequest({
      error: validatedBody.error.flatten().fieldErrors,
    });
  }

  try {
    await deleteImage(validatedBody.data.key);
    return ConventionalResponse.noContent();
  } catch (error) {
    if (error instanceof FileNotFoundError) {
      return ConventionalResponse.notFound({
        message: "Imagem não encontrada.",
      });
    }

    if (error instanceof FileDeletionError) {
      return ConventionalResponse.internalServerError({
        message: "Ocorreu um erro ao deletar a imagem.",
      });
    }

    return ConventionalResponse.internalServerError();
  }
});
