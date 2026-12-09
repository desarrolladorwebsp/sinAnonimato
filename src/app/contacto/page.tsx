import { ContactOffices } from "@/components/contact-offices";
import { ContactSection } from "@/components/contact-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { publicMetadata } from "@/lib/seo";

export const metadata = publicMetadata(
  "Contacto | Sin Anonimato",
  "Cuéntanos tu historia, escribe al equipo de Sin Anonimato o consulta nuestras oficinas en Santiago y Ñuñoa.",
  "/contacto",
);

export default function ContactPage() {
  return (
    <>
      <SiteHeader innerPage />
      <main id="contenido">
        <ContactSection />
        <ContactOffices />
      </main>
      <SiteFooter innerPage />
    </>
  );
}
