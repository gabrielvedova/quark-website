import { createPost, deletePost, getPosts, updatePost } from "@/lib/posts";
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
  UnauthorizedError,
} from "@/lib/errors";
import { ConventionalResponse } from "@/lib/responses";
import { adminAuthApiMiddleware, protectUnpublishedPosts } from "@/lib/auth";

/**
 * @swagger
 * /api/blog/posts:
 *   options:
 *     tags:
 *       - Blog
 *     summary: Consulta os métodos HTTP suportados pelo endpoint de postagens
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
 * /api/blog/posts:
 *   get:
 *     tags:
 *       - Blog
 *     summary: Lista ou busca postagens do blog
 *     description: "Retorna postagens ordenadas por data de edição. O acesso a postagens não publicadas (`published` omitido ou `false`) exige sessão administrativa autenticada."
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: integer
 *         description: Filtra por identificador numérico da postagem.
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Termo de busca em título, conteúdo ou dados do autor.
 *       - in: query
 *         name: published
 *         schema:
 *           type: string
 *           enum: ["true", "false"]
 *         description: "Filtra por status de publicação (`true` é público; qualquer outro valor exige autenticação)."
 *     responses:
 *       "200":
 *         description: Lista de postagens retornada com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/BlogPostListResponse"
 *       "400":
 *         description: Parâmetros de consulta inválidos.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ValidationErrorResponse"
 *       "401":
 *         description: Autenticação necessária para acessar posts não publicados.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 *       "404":
 *         description: Miniatura ou foto do autor não encontrada no S3.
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
export const GET = protectUnpublishedPosts(async (request: Request) => {
  const { searchParams, origin } = new URL(request.url);
  const requestMetadata = { origin };
  const paramsObject = Object.fromEntries(searchParams);
  const validatedParams = GetParamsSchema.safeParse(paramsObject);

  if (!validatedParams.success) {
    return ConventionalResponse.badRequest({
      error: validatedParams.error.flatten().fieldErrors,
    });
  }

  const params = convertGetParams(validatedParams.data);

  try {
    const data = await getPosts(params, requestMetadata);
    return ConventionalResponse.ok({ data });
  } catch (error) {
    if (error instanceof FileNotFoundError) {
      return ConventionalResponse.notFound({ message: error.message });
    }

    return ConventionalResponse.internalServerError();
  }
});

/**
 * @swagger
 * /api/blog/posts:
 *   post:
 *     tags:
 *       - Blog
 *     summary: Cria uma nova postagem no blog
 *     description: "Valida o payload com Zod, envia a miniatura e imagens Base64 embutidas no HTML para o S3 (convertendo `src` para `/api/images/raw/{key}`) e persiste a postagem no PostgreSQL."
 *     security:
 *       - sessionCookie: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/BlogPostCreateRequest"
 *     responses:
 *       "201":
 *         description: Postagem criada com sucesso.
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
 *         description: Erro ao fazer upload de imagens ou falha interna.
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
    const id = await createPost(validatedBody.data, requestMetadata);

    return ConventionalResponse.created({ data: { id } });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return ConventionalResponse.unauthorized();
    }

    if (error instanceof FileUploadError) {
      return ConventionalResponse.internalServerError({
        message: "Ocorreu um erro ao fazer upload da imagem.",
      });
    }

    return ConventionalResponse.internalServerError();
  }
});

/**
 * @swagger
 * /api/blog/posts:
 *   put:
 *     tags:
 *       - Blog
 *     summary: Atualiza uma postagem existente do blog
 *     description: Atualiza título, conteúdo HTML, miniatura e/ou status de publicação, sincronizando imagens no S3. Também aceito via PATCH.
 *     security:
 *       - sessionCookie: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/BlogPostUpdateRequest"
 *     responses:
 *       "204":
 *         description: Postagem atualizada com sucesso.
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
 *         description: Postagem ou miniatura antiga não encontrada.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 *       "500":
 *         description: Erro ao manipular imagens no S3 ou erro interno.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 *   patch:
 *     tags:
 *       - Blog
 *     summary: Atualiza parcialmente uma postagem do blog (alias de PUT)
 *     security:
 *       - sessionCookie: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/BlogPostUpdateRequest"
 *     responses:
 *       "204":
 *         description: Postagem atualizada com sucesso.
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
 *         description: Postagem não encontrada.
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
      error: validatedBody.error.flatten().fieldErrors,
    });
  }

  try {
    await updatePost(validatedBody.data, requestMetadata);
    return ConventionalResponse.noContent();
  } catch (error) {
    if (error instanceof NotFoundError) {
      return ConventionalResponse.notFound({ message: "Post não encontrado." });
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

    return ConventionalResponse.internalServerError();
  }
});

export const PATCH = PUT;

/**
 * @swagger
 * /api/blog/posts:
 *   delete:
 *     tags:
 *       - Blog
 *     summary: Remove uma postagem do blog
 *     description: Exclui a postagem no PostgreSQL e remove a miniatura e imagens vinculadas no S3.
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
 *         description: Postagem removida com sucesso.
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
 *         description: Postagem ou miniatura não encontrada.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorMessageResponse"
 *       "500":
 *         description: Erro ao deletar imagem no S3 ou falha interna.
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
      error: validatedBody.error.flatten().fieldErrors,
    });
  }

  try {
    await deletePost(validatedBody.data, requestMetadata);
    return ConventionalResponse.noContent();
  } catch (error) {
    if (error instanceof NotFoundError) {
      return ConventionalResponse.notFound({ message: "Post não encontrado." });
    }

    if (error instanceof FileNotFoundError) {
      return ConventionalResponse.notFound({
        message: "Miniatura não encontrada.",
      });
    }

    if (error instanceof FileDeletionError) {
      return ConventionalResponse.internalServerError({
        message: "Ocorreu um erro ao deletar a miniatura.",
      });
    }

    return ConventionalResponse.internalServerError();
  }
});
