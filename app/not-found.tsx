import Link from "next/link";
export default function Missing() {
  return (
    <main id="main" className="pad dark interior">
      <h1>404 · Página no encontrada</h1>
      <Link className="btn" href="/">
        Volver al inicio
      </Link>
    </main>
  );
}
