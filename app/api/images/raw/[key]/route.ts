import { FileNotFoundError } from "@/lib/errors";
import { getImageBlob } from "@/lib/images";
import { ConventionalResponse } from "@/lib/responses";

/**
 * @swagger
 * /api/images/raw/{key}:
 *   get:
 *     tags:
 *       - Imagens
 *     summary: Retorna os bytes brutos de uma imagem armazenada no Amazon S3
 *     description: "Usado pelas postagens do blog para referenciar imagens incorporadas no conteúdo HTML via `/api/images/raw/{key}`."
 *     parameters:
 *       - in: path
 *         name: key
 *         required: true
 *         schema:
 *           type: string
 *         description: Chave do objeto no Amazon S3.
 *     responses:
 *       "200":
 *         description: Conteúdo binário da imagem retornado com sucesso.
 *         content:
 *           application/octet-stream:
 *             schema:
 *               type: string
 *               format: binary
 *       "404":
 *         description: Imagem não encontrada.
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
export const GET = async (
  _request: Request,
  { params }: { params: Promise<{ key: string }> }
) => {
  const { key } = await params;

  try {
    const blob = await getImageBlob(key);
    return new Response(blob ? Buffer.from(blob) : null);
  } catch (error) {
    if (error instanceof FileNotFoundError) {
      return ConventionalResponse.notFound({
        message: "Imagem não encontrada",
      });
    }

    return ConventionalResponse.internalServerError();
  }
};
