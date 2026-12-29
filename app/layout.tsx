import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-700.css";
import "./style.css";
import "./studio.css";
import "./layout.css";
import "./features.css";
import "./finish.css";
import "./cliente.css";
import Image from "next/image";
import { Mail, Phone, MapPin, ArrowUp } from "lucide-react";
import { Header, Effects } from "./ui";
import { pages, contact } from "./data";
import Link from "next/link";
export const metadata = {
  metadataBase: new URL(
    process.env.SITE_URL || process.env.URL || "http://localhost:3410",
  ),
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <a className="skip" href="#main">
          Saltar al contenido
        </a>
        <Header />
        <Effects />
        {children}
        <footer className="pad dark foundry">
          <div className="footTop">
            <Link prefetch={false} href="/">
              <Image
                src="/images/calderon.jpg"
                alt="Talleres Calderón Construcciones Metálicas"
                width={310}
                height={52}
                unoptimized
              />
            </Link>
            <p>
              Construcciones metálicas <span>Épila, Zaragoza</span>
            </p>
            <a href="#main" aria-label="Volver arriba">
              <ArrowUp size={19} />
            </a>
          </div>
          <div className="footColumns">
            {[
              ["Empresa", 1, 6, 7, 8],
              ["Actividad", 2, 3, 4],
              ["Consultas", 5, 9],
            ].map(([label, ...ids]) => (
              <div key={label}>
                <h2>{label}</h2>
                {ids.map((id) => (
                  <Link
                    prefetch={false}
                    key={id}
                    href={"/" + pages[Number(id)].slug}
                  >
                    {pages[Number(id)].title}
                  </Link>
                ))}
              </div>
            ))}
            <div>
              <h2>Contacto</h2>
              <a href="tel:+34976603870">
                <Phone size={16} />
                {contact[0]}
              </a>
              <a href={"mailto:" + contact[1]}>
                <Mail size={16} />
                {contact[1]}
              </a>
              <a href="https://www.google.com/maps/dir/?api=1&destination=41.59161176413265,-1.269798056773046">
                <MapPin size={16} />
                <span>
                  Av. Opel España, nave 5<br />
                  50290 Épila, Zaragoza
                </span>
              </a>
            </div>
          </div>
          <div className="footBase">
            <span>
              © Talleres Calderón · Diseñado y desarrollado por IPGSOFT
            </span>
            <div>
              {pages.slice(10).map((p) => (
                <Link prefetch={false} key={p.slug} href={"/" + p.slug}>
                  {p.title}
                </Link>
              ))}
            </div>
          </div>
        </footer>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Talleres Calderón Construcciones Metálicas S.L.",
              telephone: contact[0],
              email: contact[1],
            }),
          }}
        />
      </body>
    </html>
  );
}
