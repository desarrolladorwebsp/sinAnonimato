import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { ParticipantSupportSection } from "@/components/participant-support-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SponsorBrandStrip } from "@/components/sponsor-brand-strip";
import { SponsorForm } from "@/components/sponsor-form";
import { SponsorSection } from "@/components/sponsor-section";
import { publicMetadata } from "@/lib/seo";

export const metadata = publicMetadata(
  "Auspiciadores | Sin Anonimato",
  "Explora oportunidades de auspicio en Sin Anonimato, conoce a las marcas que nos acompañan y descubre cómo producir tu propio podcast.",
  "/auspiciadores",
);

export default function SponsorsPage() {
  return (
    <>
      <SiteHeader innerPage />
      <main id="contenido">
        <section className="sponsor-invitation" aria-labelledby="sponsor-invitation-title">
          <div className="podcast-wrap sponsor-invitation-copy">
            <p className="section-eyebrow">Alianzas comerciales</p>
            <h1 id="sponsor-invitation-title"><span>Conectamos marcas</span> con historias reales.</h1>
            <p>Explora oportunidades de auspicio, presencia de marca e integración en nuestros contenidos audiovisuales.</p>
            <SponsorForm />
          </div>
        </section>
        <SponsorBrandStrip animated={false} />
        <section className="sponsor-production" aria-labelledby="sponsor-production-title">
          <div className="podcast-wrap">
            <p className="section-eyebrow">Desarrollo y producción</p>
            <div className="sponsor-production-grid">
              <div>
                <h2 id="sponsor-production-title">Un podcast creado por Smart<span>Pro</span> y Smart<span>Studio</span>.</h2>
                <p>Integramos estrategia, línea editorial, producción audiovisual, marketing y difusión para dar vida a conversaciones reales.</p>
                <ul className="sponsor-production-links" aria-label="Sitios del equipo de producción">
                  <li><a href="https://smartpro.cl/">smartpro.cl <ArrowUpRight size={15} aria-hidden="true" /></a></li>
                  <li><a href="https://smartstudio.cl/">smartstudio.cl <ArrowUpRight size={15} aria-hidden="true" /></a></li>
                </ul>
              </div>
              <div>
                <h3>¿Te gustaría tener tu propio podcast?</h3>
                <p>Creamos, producimos y difundimos tu proyecto con una estrategia de comunicación a tu medida.</p>
                <Link href="/contacto" className="sponsor-action sponsor-production-contact">
                  Contáctanos <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
        <ParticipantSupportSection />
        <SponsorSection standalone />
      </main>
      <SiteFooter innerPage />
    </>
  );
}
