import { ProductForm } from "@/products";

export default function NewProductPage() {
  return (
    <main className="mx-auto max-w-xl space-y-6 p-6">
      <h1 className="text-2xl font-semibold">Add product</h1>
      <ProductForm />
    </main>
  );
}
