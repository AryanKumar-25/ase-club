import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto grid min-h-[70vh] max-w-3xl place-content-center px-5 text-center">
      <p className="font-display text-7xl font-semibold text-white/15">404</p>
      <h1 className="font-display mt-4 text-3xl">This page doesn&apos;t exist</h1>
      <p className="mt-3 text-mist">The link may be old or mistyped.</p>
      <Link href="/" className="mx-auto mt-8 rounded-full bg-white px-5 py-2.5 font-medium text-ink hover:bg-sun">
        Go to the home page
      </Link>
    </section>
  );
}
