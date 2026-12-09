"use client";

import { CheckCircle, X } from "@phosphor-icons/react";
import { useRef, useState, type FormEvent } from "react";

type SupportStatus = "idle" | "sending" | "sent" | "sentWithoutReceipt";

export function ParticipantSupportForm({ episodes }: { episodes: { id: string; title: string }[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const sending = useRef(false);
  const [status, setStatus] = useState<SupportStatus>("idle");
  const [error, setError] = useState("");
  const sent = status === "sent" || status === "sentWithoutReceipt";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;

    const fields = new FormData(event.currentTarget);
    const message = {
      kind: "participant-support",
      name: String(fields.get("name") ?? "").trim(),
      email: String(fields.get("email") ?? "").trim(),
      phone: String(fields.get("phone") ?? "").trim(),
      episodeId: String(fields.get("episodeId") ?? ""),
      story: String(fields.get("story") ?? "").trim(),
    };

    setError("");
    if (message.name.length < 2 || message.story.length < 8) {
      setError("Escribe tu nombre y cuéntanos brevemente cómo te gustaría ayudar.");
      return;
    }

    sending.current = true;
    setStatus("sending");

    try {
      const response = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(message),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok || data?.ok !== true) {
        setStatus("idle");
        if (response.status === 429) {
          setError("Hay demasiados envíos. Inténtalo de nuevo en unos minutos.");
        } else if (response.status === 400) {
          setError("Revisa tus datos y el capítulo seleccionado antes de volver a enviar.");
        } else {
          setError("No pudimos enviar tu ofrecimiento. Inténtalo de nuevo en unos minutos.");
        }
        return;
      }

      setStatus(data.confirmationSent === true ? "sent" : "sentWithoutReceipt");
    } catch {
      setStatus("idle");
      setError("No pudimos conectar con el sitio. Inténtalo de nuevo.");
    } finally {
      sending.current = false;
    }
  }

  function close() {
    if (!sending.current) dialog.current?.close();
  }

  return (
    <>
      <button className="sponsor-action story-submit" type="button" onClick={() => dialog.current?.showModal()}>
        Quiero ayudar
      </button>
      <dialog
        ref={dialog}
        className="info-dialog sponsor-dialog support-dialog"
        aria-labelledby="support-form-title"
        onCancel={event => { if (sending.current) event.preventDefault(); }}
        onClose={() => { setStatus("idle"); setError(""); }}
        onClick={event => { if (event.target === event.currentTarget) close(); }}
      >
        <div className="info-dialog-content">
          <button className="info-close" type="button" disabled={status === "sending"} aria-label="Cerrar formulario de apoyo" onClick={close}>
            <X size={22} aria-hidden="true" />
          </button>
          {sent ? (
            <div className="support-confirmation" role="status">
              <CheckCircle size={52} aria-hidden="true" />
              <h2 id="support-form-title">Recibimos tu ofrecimiento</h2>
              <p>{status === "sent"
                ? "El equipo del podcast recibió tu ofrecimiento. Recibirás un comprobante en tu correo."
                : "El equipo del podcast recibió tu ofrecimiento, pero no pudimos enviar el comprobante a tu correo."}</p>
              <button type="button" className="podcast-secondary" onClick={close}>Cerrar</button>
            </div>
          ) : (
            <>
              <h2 id="support-form-title">Ofrece tu apoyo</h2>
              <form className="sponsor-form" method="post" onSubmit={submit} aria-busy={status === "sending"}>
                <label>Nombre completo<input name="name" required minLength={2} maxLength={120} autoComplete="name" /></label>
                <label>Correo electrónico<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
                <label>Teléfono (opcional)<input name="phone" type="tel" maxLength={40} autoComplete="tel" /></label>
                <label>
                  Participante o capítulo
                  <select name="episodeId" required defaultValue="">
                    <option value="" disabled>Selecciona un capítulo</option>
                    {episodes.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
                    <option value="other">Otro participante</option>
                  </select>
                </label>
                <label className="sponsor-field-wide">
                  ¿Cómo te gustaría ayudar?
                  <textarea name="story" required minLength={8} maxLength={5000} rows={4} placeholder="Escribe tu comentario. Puedes incluir el nombre de la persona a quien quieres apoyar." />
                </label>
                {error && <p className="sponsor-field-wide sponsor-form-error" role="alert">{error}</p>}
                <button type="submit" className="sponsor-field-wide sponsor-action story-submit" disabled={status === "sending"}>
                  {status === "sending" ? "Enviando…" : "Enviar ofrecimiento"}
                </button>
              </form>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
