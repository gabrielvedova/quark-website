import SwaggerDocs from "@/components/swagger/SwaggerDocs";

export const metadata = {
  title: "Quark API — Documentação Swagger",
  description:
    "Documentação interativa OpenAPI/Swagger das rotas de API da Plataforma Quark.",
};

/**
 * Página dedicada à visualização interativa da documentação Swagger/OpenAPI da API.
 */
export default function ApiDocsPage() {
  return <SwaggerDocs />;
}
