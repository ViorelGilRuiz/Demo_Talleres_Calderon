import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main">
      <div className="title wrap">
        <h1>Esta página no existe</h1>
        <p>Puede que la dirección haya cambiado.</p>
        <Link className="btn" href="/">
          Volver al inicio
        </Link>
      </div>
      <div className="legalEnd" />
    </main>
  );
}
