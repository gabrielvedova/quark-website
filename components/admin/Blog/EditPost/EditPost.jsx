"use client";
import { useEffect, useState } from "react";
import styles from "./EditPost.module.css";
import { IoMdCloudDownload } from "react-icons/io";
import { useRouter } from "next/navigation";

import PopUp from "@/components/admin/PopUp/PopUp";

export default function EditPost({ id }) {
  const router = useRouter();
  const postId = Number(id);
  const [posts, setPost] = useState({
    id: postId,
    title: "",
    content: "",
    miniatureUrl: null,
  });
  const [submit, setSubmit] = useState({
    submit: false,
    message: "Deseja salvar as alterações?",
  });

  useEffect(() => {
    async function getPost() {
      if (Number.isNaN(postId)) return;

      const response = await fetch(`/api/blog/posts?id=${postId}`);
      if (!response.ok) return;

      const payload = await response.json();
      const post = Array.isArray(payload?.data)
        ? payload.data[0]
        : payload?.data;

      if (post) {
        setPost(post);
      }
    }

    getPost();
  }, [postId]);

  async function putPost() {
    const data = {
      id: postId,
      title: posts.title,
      content: posts.content,
    };

    if (
      typeof posts.miniatureUrl === "string" &&
      posts.miniatureUrl.startsWith("data:")
    ) {
      data.miniatureFile = posts.miniatureUrl.split(",")[1];
    }

    const response = await fetch("/api/blog/posts", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (response.ok) {
      router.push("/admin/blog");
    } else {
      console.error("Erro ao atualizar post");
    }
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const newMiniatureUrl = reader.result;
      setPost((prevPost) => ({
        ...prevPost,
        miniatureUrl: newMiniatureUrl,
      }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className={styles.container}>
      <div className={styles.form}>
        <div className={styles.item}>
          <h3>Título</h3>
          <input
            type="text"
            placeholder="Título"
            value={posts.title}
            onChange={(e) => setPost({ ...posts, title: e.target.value })}
          />
        </div>
        <div className={styles.item}>
          <h3>Descrição</h3>
          <textarea
            placeholder="Descrição"
            rows={6}
            value={posts.content}
            onChange={(e) => setPost({ ...posts, content: e.target.value })}
          ></textarea>
        </div>
        <div className={styles.item}>
          <h3>Imagem</h3>
          <input
            type="file"
            onChange={handleImageChange}
            id="fileInput"
            className={styles.fileInput}
          />
          <label htmlFor="fileInput">
            <IoMdCloudDownload size={60} color="#fff" />
          </label>
          {posts.miniatureUrl && (
            <img
              src={posts.miniatureUrl}
              alt="Preview"
              style={{ marginTop: "10px", maxWidth: "100%" }}
            />
          )}
        </div>
        <button onClick={() => setSubmit({ ...submit, submit: true })}>
          Editar Post
        </button>
        {submit.submit && (
          <PopUp data={submit} setData={setSubmit} onClick={putPost} />
        )}
      </div>
    </div>
  );
}
