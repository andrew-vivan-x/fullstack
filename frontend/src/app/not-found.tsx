import { Home } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-6 text-center">
      <h1 className="mt-6 text-7xl font-bold tracking-tight text-gray-900">
        404
      </h1>

      <h2 className="mt-2 text-xl font-semibold text-gray-800">
        Page Not Found
      </h2>

      <p className="mt-2 max-w-md text-sm text-gray-500">
        Sorry, the page you&apos;re looking for doesn&apos;t exist or may have
        been moved.
      </p>

    <a      
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary"
      >
        Go Home
      </a>
    </main>
  );
}