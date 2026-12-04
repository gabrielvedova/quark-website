import Menu from "@/components/admin/Menu/Menu";
import EditPost from "@/components/admin/Blog/EditPost/EditPost";

export default async function Page({ params }) {
  const { id } = await params;

  return (
    <>
      <Menu current="blog" />
      <EditPost id={id} />
    </>
  );
}
