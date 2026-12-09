import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import Image from "next/image";
import Link from "next/link";
import styles from "./press-section.module.css";

const articles = [
  {
    publisher: "Página 7",
    title: "Gloria Ortiz reveló la significativa promesa que le hizo a su hija Isidora tras su muerte",
    url: "https://www.pagina7.cl/redes-sociales/gloria-ortiz-revelo-la-significativa-promesa-que-le-hizo-a-su-hija-isidora-tras-su-muerte/",
    date: "2026-12-05",
    logo: "/images/prensa/pagina-7.svg",
    capture: {
      src: "/images/prensa/pagina-7-mencion.webp",
      width: 1188,
      height: 146,
      alt: "Página 7 menciona que Gloria Ortiz conversó con Felipe Vidal en el pódcast Sin Anonimato.",
      underline: { left: "71.3%", top: "41.1%", width: "21.8%" },
    },
  },
  {
    publisher: "Central Noticia",
    title: "“Sigas encontrando la fuerza de vivir”: madre de Isidora recibe sentido mensaje de su psicóloga",
    url: "https://www.centralnoticia.cl/nacional/2026/12/05/madre-de-isidora-psicologa-mensaje/439422/",
    date: "2026-12-05",
    logo: "/images/prensa/central-noticia.svg",
    capture: {
      src: "/images/prensa/central-noticia-mencion.webp",
      width: 1248,
      height: 244,
      alt: "Central Noticia menciona que Miranda escribió un testimonio en los comentarios del episodio de Sin Anonimato con Gloria Ortiz.",
      underline: { left: "21.3%", top: "59.8%", width: "24.3%" },
    },
  },
];

const pressDate = new Intl.DateTimeFormat("es-CL", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function PressSection({ archive = false }: { archive?: boolean }) {
  const Heading = archive ? "h1" : "h2";
  const ArticleHeading = archive ? "h2" : "h3";

  return (
    <section id="prensa" aria-labelledby="press-heading" className={styles.section}>
      <div className="podcast-wrap">
        <div className={styles.header}>
          <div>
            <p className="section-eyebrow">En la prensa</p>
            <Heading id="press-heading" className={styles.heading}>
              Sin Anonimato en los medios
            </Heading>
            <p className={styles.intro}>Noticias que han destacado nuestras entrevistas.</p>
          </div>

          {!archive && (
            <Link href="/prensa" className={styles.archiveLink}>
              Ver todas las noticias <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          )}
        </div>

        <ul role="list" className={styles.cards}>
          {articles.map(({ publisher, title, url, date, logo, capture }) => (
            <li key={url}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className={archive ? `${styles.card} ${styles.archiveCard}` : styles.card}
              >
                <Image alt="" src={logo} width={104} height={55} unoptimized className={styles.logo} />
                <div className={styles.story}>
                  <ArticleHeading className={styles.title}>{title}</ArticleHeading>
                  <p className={styles.metadata}>
                    {publisher} <span aria-hidden="true">·</span>{" "}
                    <time dateTime={date}>{pressDate.format(new Date(date))}</time>
                  </p>
                </div>
                {archive ? (
                  <>
                    <figure className={styles.evidence}>
                      <figcaption className={styles.evidenceLabel}>Mención en la noticia</figcaption>
                      <div className={styles.captureFrame}>
                        <div className={styles.capture}>
                          <Image
                            src={capture.src}
                            alt={capture.alt}
                            width={capture.width}
                            height={capture.height}
                            unoptimized
                          />
                          <span className={styles.underline} style={capture.underline} aria-hidden="true" />
                        </div>
                      </div>
                    </figure>
                    <span className={styles.readLink}>
                      Leer en {publisher}
                      <ArrowUpRight className={styles.cardArrow} size={18} aria-hidden="true" />
                    </span>
                  </>
                ) : (
                  <ArrowUpRight className={styles.cardArrow} size={20} aria-hidden="true" />
                )}
                <span className="sr-only">(abre en una pestaña nueva)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
