"use client";

import dynamic from "next/dynamic";
import "swagger-ui-react/swagger-ui.css";
import styles from "./SwaggerDocs.module.css";

const SwaggerUI = dynamic(() => import("swagger-ui-react"), {
  ssr: false,
  loading: () => (
    <p className={styles.loading}>Carregando documentação da API...</p>
  ),
});

/**
 * Renderiza a interface interativa do Swagger UI consumindo `/api/docs`.
 */
export default function SwaggerDocs() {
  return (
    <div className={styles.wrapper}>
      <SwaggerUI url="/api/docs" />
    </div>
  );
}
