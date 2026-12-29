import Image from "next/image";
import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" className="lost">
      <div className="wrap">
        <div>
          <h1>Aquí falta una pieza</h1>
          <p>
            Esta página no existe o ha cambiado de dirección. Puedes volver al
            inicio o ver lo que hacemos.
          </p>
          <div className="actions">
            <Link className="btn light" href="/">
              Volver al inicio
            </Link>
            <Link className="btn line" href="/servicios">
              Ver servicios
            </Link>
          </div>
        </div>
        <Image
          src="/modelos/union.webp"
          alt=""
          width={1280}
          height={853}
          unoptimized
          priority
        />
      </div>
    </main>
  );
}
