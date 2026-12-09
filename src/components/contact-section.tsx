import Image from "next/image";
import { BrushMark } from "@/components/brush-mark";
import { SocialLinks } from "@/components/social-links";
import { StoryForm } from "@/components/story-form";

export function ContactSection() {
  return (
    <>
      <section id="contacto" className="contact-cover" aria-labelledby="contact-cover-title">
        <picture className="contact-cover-photo">
          <source media="(max-width: 48rem)" srcSet="/images/contacto/butaca-vertical.webp" />
          <Image src="/images/contacto/butaca-estudio.webp" alt="" fill unoptimized loading="eager" fetchPriority="high" />
        </picture>
        <div className="podcast-wrap">
          <div className="contact-cover-copy">
            <p className="contact-cover-kicker">Contacto</p>
            <h1 id="contact-cover-title" aria-label="Envíanos tu caso" className="contact-cover-title">
              <span className="block">Envíanos</span>
              <BrushMark active>Tu caso</BrushMark>
            </h1>
            <p className="contact-cover-description">Si tienes una historia que contar, queremos escucharte.</p>
            <div className="contact-cover-actions">
              <a className="podcast-primary contact-cover-primary" href="#formulario">Cuéntanos tu historia</a>
              <a className="editorial-link" href="#oficinas">Ver ubicación de nuestras oficinas</a>
            </div>
          </div>
        </div>
      </section>
      <section id="formulario" className="contact-form-section" aria-label="Formulario de contacto" tabIndex={-1}>
        <div className="podcast-wrap contact-form-layout">
          <StoryForm />
          <div className="contact-form-socials"><SocialLinks variant="cues" /></div>
        </div>
      </section>
    </>
  );
}
