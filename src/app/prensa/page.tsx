import { PressSection } from "@/components/press-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { publicMetadata } from "@/lib/seo";

export const metadata = publicMetadata(
  "Sin Anonimato en los medios",
  "Consulta las entrevistas y menciones del podcast Sin Anonimato en medios de comunicación.",
  "/prensa",
);

export default function PressPage() {
  return (
    <>
      <SiteHeader innerPage />
      <main id="contenido">
        <PressSection archive />
      </main>
      <SiteFooter innerPage />
    </>
  );
}
