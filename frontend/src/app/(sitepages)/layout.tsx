// src/app/(sitepages)/layout.tsx
import Header from "@/sitepages/layout/Header";
import Footer from "@/sitepages/layout/Footer";

export default function SitePagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}