import { EditProduct } from "@/products";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <main className="mx-auto max-w-xl space-y-6 p-6">
      <h1 className="text-2xl font-semibold">Edit product</h1>
      <EditProduct id={id} />
    </main>
  );
}
