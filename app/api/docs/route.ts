import { NextResponse } from "next/server";
import { getApiDocs } from "@/lib/swagger";

export const dynamic = "force-static";

/**
 * @swagger
 * /api/docs:
 *   get:
 *     tags:
 *       - Documentação
 *     summary: Retorna a especificação OpenAPI 3.0.3 da API
 *     description: "Fornece o documento JSON completo no padrão OpenAPI 3.0.3 utilizado pelo Swagger UI em `/api-docs`."
 *     responses:
 *       "200":
 *         description: Especificação OpenAPI 3.0.3 retornada com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               description: Documento OpenAPI 3.0.3 em formato JSON.
 */
export async function GET() {
  return NextResponse.json(getApiDocs());
}
