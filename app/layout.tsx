import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-700.css";
import "./style.css";
import Image from "next/image";
import Link from "next/link";
import { Header } from "./ui";
import { contact, legal, pages } from "./data";

export const metadata = {
  metadataBase: new URL(
    process.env.SITE_URL || process.env.URL || "http://localhost:3410",
  ),
  robots: { index: false, follow: false },
};
// Cercha dibujada como remate del pie
const n = 24;
const truss =
  "M0 38H1200M0 6H1200" +
  [...Array(n).keys()]
    .map((i) => `M${i * 50} 38L${i * 50 + 25} 6L${i * 50 + 50} 38`)
    .join("");
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <a className="skip" href="#main">
          Saltar al contenido
        </a>
        <Header />
        {children}
        <footer>
          <svg
            className="truss"
            viewBox="0 0 1200 44"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <path d={truss} />
          </svg>
          <div className="wrap">
            <div className="ask">
              <p>
                ¿Tienes un plano
                <br />o solo una idea?
              </p>
              <div>
                <a className="big" href={contact.tel}>
                  {contact.phone}
                </a>
                <Link className="btn light" href="/contacto">
                  Pedir presupuesto
                </Link>
              </div>
            </div>
            <div className="foot">
              <Link prefetch={false} href="/">
                <Image
                  src="/images/calderon-blanco.webp"
                  alt="Talleres Calderón Construcciones Metálicas"
                  width={432}
                  height={72}
                  unoptimized
                />
              </Link>
              <address>
                {contact.street}
                <br />
                {contact.town}
                <br />
                <a href={"mailto:" + contact.mail}>{contact.mail}</a>
              </address>
              <nav aria-label="Pie de página">
                {pages.slice(1).map((p) => (
                  <Link prefetch={false} key={p.slug} href={"/" + p.slug}>
                    {p.title}
                  </Link>
                ))}
              </nav>
            </div>
            <div className="small">
              <span>
                © Talleres Calderón · Diseñado y desarrollado por IPGSOFT.
              </span>
              <span>
                {legal.map((p) => (
                  <Link prefetch={false} key={p.slug} href={"/" + p.slug}>
                    {p.title}
                  </Link>
                ))}
              </span>
            </div>
          </div>
        </footer>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "LocalBusiness",
              name: "Talleres Calderón Construcciones Metálicas S.L.",
              telephone: "+34" + contact.phone.replaceAll(" ", ""),
              email: contact.mail,
              address: {
                "@type": "PostalAddress",
                streetAddress: contact.street,
                postalCode: "50290",
                addressLocality: "Épila",
                addressRegion: "Zaragoza",
                addressCountry: "ES",
              },
            }),
          }}
        />
      </body>
    </html>
  );
}
