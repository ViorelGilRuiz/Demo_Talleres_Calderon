import Image from "next/image";
import Link from "next/link";
import { ArrowUp, ArrowUpRight, MapPin, Mail, Phone } from "lucide-react";
import { contact, legal, pages } from "./data";

function Drawing() {
  return (
    <svg
      className="portalDrawing"
      viewBox="0 0 540 220"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i} transform={`translate(${i * 48},${-i * 12})`}>
          <path
            strokeWidth="2"
            d="M25 201V120L137 72L249 120V201M25 125L137 78L249 125M29 201V125M245 125V201M18 201H36M238 201H256"
          />
          <path d="M25 120H249M25 116H249M40 116L56 108L73 116L89 95L105 116L121 81L137 116L153 81L169 116L185 95L201 116L217 108L233 116M25 151L53 120M249 151L221 120" />
        </g>
      ))}
      {[25, 53, 81, 109, 137, 165, 193, 221, 249].map((x) => (
        <path key={x} d={`M${x} ${72 + (Math.abs(137 - x) * 3) / 7}l240 -60`} />
      ))}
      <path d="M25 201l240 -60M249 201l240 -60M249 120l48 69m-48 12l48 -93M441 72l48 69m-48 12l48 -93M12 214H259m-234 -9v14m224 -14v14M8 120V201M0 120h20M0 201h20" />
    </svg>
  );
}
export function Footer() {
  return (
    <footer className="metalEnd">
      <div className="wrap">
        <div className="endLead">
          <div>
            <h2>¿Tienes un proyecto en mente?</h2>
            <Link href="/contacto#presupuesto" className="endButton">
              Pedir presupuesto <ArrowUpRight size={20} />
            </Link>
          </div>
          <Drawing />
        </div>
        <div className="endGrid">
          <Link href="/" className="endBrand">
            <Image
              src="/images/calderon-blanco.webp"
              alt="Talleres Calderón · Inicio"
              width={432}
              height={72}
              unoptimized
            />
          </Link>
          <address>
            <a className="endTel" href={contact.tel}>
              <Phone size={20} />
              {contact.phone}
            </a>
            <a href={"mailto:" + contact.mail}>
              <Mail size={18} />
              {contact.mail}
            </a>
          </address>
          <address>
            <Link href="/contacto#ubicacion">
              <MapPin size={20} />
              <span>
                {contact.street}
                <br />
                {contact.town}
              </span>
            </Link>
            <a
              className="endRoute"
              href={contact.route}
              target="_blank"
              rel="noopener noreferrer"
            >
              Cómo llegar <ArrowUpRight size={17} />
            </a>
          </address>
          <nav aria-label="Pie de página">
            <Link href="/">Inicio</Link>
            {pages.slice(1).map((p) => (
              <Link key={p.slug} href={"/" + p.slug}>
                {p.title}
              </Link>
            ))}
          </nav>
          <a href="#main" className="endUp" aria-label="Volver arriba">
            <ArrowUp size={20} />
          </a>
        </div>
        <div className="endBase">
          <span>© Talleres Calderón</span>
          <div>
            {legal.map((p) => (
              <Link key={p.slug} href={"/" + p.slug}>
                {p.title}
              </Link>
            ))}
          </div>
          <span>Diseñado y desarrollado por IPGSOFT.</span>
        </div>
      </div>
    </footer>
  );
}
