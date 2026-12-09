import { validateContact, type ContactErrors } from "@/lib/contact";
import { getEpisodes } from "@/lib/podcast";
import { ContactMailError, createResendTransport, deliverContact } from "@/lib/send-contact";
import { AuthorizationError } from "@/lib/authorizations/config";
import { database } from "@/lib/authorizations/db";
import { body, privateHeaders, rateLimit, sameOrigin } from "@/lib/authorizations/http";

function fieldSource(payload: unknown) {
  if (!payload || typeof payload !== "object") {
    return { name: "", email: "", phone: "", story: "" };
  }

  const record = payload as Record<string, unknown>;
  return {
    name: record.name,
    email: record.email,
    phone: record.kind === "sponsorship" ? "" : record.phone,
    story: record.story,
  };
}

export async function POST(request: Request) {
  let payload: unknown;

  try {
    sameOrigin(request);
    payload = await body(request, 24000);
  } catch (error) {
    return Response.json({ ok: false }, { status: error instanceof AuthorizationError ? error.status : 400, headers: privateHeaders });
  }

  const record = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
  const isSponsorship = record.kind === "sponsorship";
  const isParticipantSupport = record.kind === "participant-support";
  const episodeId = typeof record.episodeId === "string" ? record.episodeId : "";
  if (isParticipantSupport && episodeId !== "other" && !/^[\w-]{11}$/.test(episodeId)) {
    return Response.json({ ok: false }, { status: 400, headers: privateHeaders });
  }
  const sponsorCompany = typeof record.company === "string"
    ? record.company.replace(/[\u0000\r\n]/g, " ").trim()
    : "";
  if (isSponsorship && (sponsorCompany.length < 2 || sponsorCompany.length > 120)) {
    return Response.json({ ok: false }, { status: 400, headers: privateHeaders });
  }

  const { value, errors } = validateContact(fieldSource(payload));

  if (!value) {
    return Response.json({ ok: false, errors: errors satisfies ContactErrors }, { status: 400, headers: privateHeaders });
  }

  try {
    const transport = createResendTransport();
    const db = database();
    // Persistent quotas work across serverless instances and do not store IPs or raw emails.
    await rateLimit(db, "contact:global", 10, 60);
    await rateLimit(db, `contact:recipient:${value.email.toLowerCase()}`, 2, 600);
    let supportParticipant: string | undefined;
    if (isParticipantSupport) {
      supportParticipant = episodeId === "other"
        ? "Otro participante (ver comentario)"
        : (await getEpisodes()).find(episode => episode.id === episodeId)?.title;
      if (!supportParticipant) {
        return Response.json({ ok: false }, { status: 400, headers: privateHeaders });
      }
    }

    const options = isSponsorship ? { sponsorCompany } : supportParticipant ? { supportParticipant } : undefined;
    const result = await deliverContact(value, transport, options);
    return Response.json({ ok: true, confirmationSent: result.confirmationSent }, { headers: privateHeaders });
  } catch (error) {
    if (error instanceof AuthorizationError) return Response.json({ ok: false }, { status: error.status, headers: privateHeaders });
    if (error instanceof ContactMailError && error.code === "missing_key") {
      console.error("Contacto: falta RESEND_API_KEY");
      return Response.json({ ok: false }, { status: 503, headers: privateHeaders });
    }

    console.error("Contacto: no se pudo enviar el correo");
    return Response.json({ ok: false }, { status: 503, headers: privateHeaders });
  }
}
