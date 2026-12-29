import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-700.css";
import "./style.css";
import "./end.css";
import { Footer } from "./footer";
import { Header } from "./ui";
import { contact } from "./data";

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
        {children}
        <Footer />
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
