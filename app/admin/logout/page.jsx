"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Page() {
  const router = useRouter();

  useEffect(() => {
    fetch("/api/logout", { method: "POST" }).then((response) => {
      if (response.ok) {
        router.push("/login");
      }
    });
  }, [router]);

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        fontSize: "1.5rem",
      }}
    >
      Saindo...
    </div>
  );
}
