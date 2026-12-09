import { ChatCircle, EnvelopeSimple, User } from "@phosphor-icons/react/ssr";
import { Suspense } from "react";
import { getEpisodes } from "@/lib/podcast";
import { ParticipantSupportForm } from "./participant-support-form";

async function SupportAction() {
  const episodes = await getEpisodes();

  return <ParticipantSupportForm episodes={episodes.map(({ id, title }) => ({ id, title }))} />;
}

export function ParticipantSupportSection() {
  return (
    <section id="apoyo" className="participant-support" aria-labelledby="participant-support-title">
      <div className="participant-support-hero">
        <div className="podcast-wrap participant-support-copy">
          <p className="section-eyebrow">Apoyo a participantes</p>
          <h2 id="participant-support-title">Hagamos que la ayuda llegue.</h2>
          <p>Si quieres apoyar a alguien que participó en el podcast, cuéntanos cómo.</p>
          <Suspense fallback={<button type="button" className="sponsor-action story-submit" disabled>Quiero ayudar</button>}>
            <SupportAction />
          </Suspense>
        </div>
      </div>
      <ol className="podcast-wrap participant-support-steps" aria-label="Cómo ofrecer tu ayuda">
        <li><User size={26} aria-hidden="true" /> Elige a quién apoyar</li>
        <li><ChatCircle size={26} aria-hidden="true" /> Cuéntanos cómo</li>
        <li><EnvelopeSimple size={26} aria-hidden="true" /> Recibe tu comprobante</li>
      </ol>
    </section>
  );
}
