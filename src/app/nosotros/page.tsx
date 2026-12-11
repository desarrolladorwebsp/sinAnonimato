import { ArrowRight, ArrowUpRight, Play } from "@phosphor-icons/react/ssr";
import Image from "next/image";
import Link from "next/link";
import interviewPhoto from "../../../public/images/capitulos/camila-y-felipe-retoque.webp";
import studioPhoto from "../../../public/images/contacto/butaca-estudio.webp";
import presenterPhoto from "../../../public/images/portada/felipe-vidal-luz-1120.webp";
import studioLogo from "../../../public/images/smartstudio-footer.webp";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { publicMetadata } from "@/lib/seo";

export const metadata = publicMetadata(
  "Nosotros | Sin Anonimato",
  "Conoce Sin Anonimato, el podcast de historias de vida producido por SmartStudio junto a SmartPro y conducido por Felipe Vidal.",
  "/nosotros",
  interviewPhoto.src,
);

export default function AboutPage() {
  return (
    <>
      <SiteHeader innerPage />
      <main id="contenido" className="about-page">
        <section className="about-hero" aria-labelledby="about-hero-title">
          <div className="podcast-wrap about-hero-content">
            <p className="section-eyebrow">Nosotros</p>
            <h1 id="about-hero-title">
              <span>Historias que</span>{" "}<span>merecen ser</span>{" "}<span>escuchadas.</span>
            </h1>
            <p className="about-description">Un podcast de conversaciones e historias de vida.</p>
            <Link href="/capitulos" className="podcast-primary">
              <Play size={16} weight="fill" aria-hidden="true" />
              Ver capítulos
            </Link>
          </div>
          <div className="about-hero-photo">
            <Image
              src={interviewPhoto}
              alt="Felipe Vidal entrevista a Camila Almonacid en el set de Sin Anonimato"
              fill
              preload
              sizes="(min-width: 60rem) 59vw, 100vw"
            />
          </div>
        </section>

        <section className="about-story" aria-labelledby="about-story-title">
          <div className="podcast-wrap about-story-layout">
            <div className="about-story-content">
              <p className="section-eyebrow">Quiénes somos</p>
              <h2 id="about-story-title">Sin Anonimato</h2>
              <p className="about-description">Escuchamos a personas que comparten lo que han vivido, a su ritmo y con sus propias palabras.</p>
              <div className="about-studio-credit">
                <Image src={studioLogo} alt="SmartStudio" sizes="11rem" />
                <p>Producción audiovisual junto a SmartPro.</p>
                <a href="https://smartstudio.cl/" className="editorial-link">
                  Conocer SmartStudio <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
            </div>
            <div className="about-story-photo">
              <Image
                src={studioPhoto}
                alt=""
                fill
                sizes="(min-width: 60rem) 57vw, (min-width: 44rem) 45vw, 100vw"
              />
            </div>
          </div>
        </section>

        <section className="about-presenter podcast-wrap" aria-labelledby="about-presenter-title">
          <div className="about-presenter-heading">
            <p className="section-eyebrow">Presentador</p>
            <h2 id="about-presenter-title">Felipe Vidal</h2>
          </div>
          <div className="about-presenter-photo">
            <Image
              src={presenterPhoto}
              alt="Felipe Vidal en el estudio de Sin Anonimato"
              fill
              sizes="(min-width: 76rem) 35rem, (min-width: 60rem) 49vw, (min-width: 44rem) 46vw, 100vw"
            />
          </div>
          <div className="about-presenter-content">
            <p className="about-presenter-role">Periodista y animador chileno</p>
            <p className="about-description">
              Felipe Vidal conduce Sin Anonimato y tiene una amplia trayectoria en la televisión chilena.
              Trabajó en prensa y programas de La Red e integró los paneles de <em>Buenos Días a Todos</em> en
              TVN y <em>¡Hay que decirlo!</em> en Canal&nbsp;13.
            </p>
            <Link href="/capitulos#episodios" className="editorial-link">
              Ver sus entrevistas <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter innerPage />
    </>
  );
}
