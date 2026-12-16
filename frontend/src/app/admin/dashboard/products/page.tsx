import { ProductList } from "@/products";

export default function ProductsPage() {
  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <h1 className="text-2xl font-semibold">Products</h1>
      <ProductList />
    </main>
  );
}
