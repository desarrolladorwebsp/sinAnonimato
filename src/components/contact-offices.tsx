"use client";

import {
  ArrowUpRight,
  CalendarCheck,
  Car,
  Clock,
  EnvelopeSimple,
  NavigationArrow,
} from "@phosphor-icons/react";
import Script from "next/script";
import { createElement, useEffect, useRef, useState } from "react";
import { SocialLinks } from "@/components/social-links";
import { contactDetails } from "@/content/site";

const offices = [
  {
    name: "Santiago",
    street: contactDetails.street,
    mapQuery: "Santa Elena 941 B, Santiago, Chile",
    position: "-33.4540437,-70.6318675",
  },
  {
    name: "Ñuñoa",
    street: "Vicuña Mackenna 920, of. 726",
    mapQuery: "Av. Vicuña Mackenna 920, Ñuñoa, Chile",
    position: "-33.4535032,-70.6301634",
  },
] as const;

type Office = (typeof offices)[number];

const mapsKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
const mapId = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID;

function OfficeMap({ activeOffice, selectOffice }: {
  activeOffice: Office;
  selectOffice: (office: Office) => void;
}) {
  const mapArea = useRef<HTMLDivElement>(null);
  const [loadNative, setLoadNative] = useState(false);
  const [nativeReady, setNativeReady] = useState(false);

  useEffect(() => {
    if (!mapsKey || !mapId || !mapArea.current) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setLoadNative(true);
      observer.disconnect();
    }, { rootMargin: "160px" });
    observer.observe(mapArea.current);
    return () => observer.disconnect();
  }, []);

  const query = encodeURIComponent(activeOffice.mapQuery);

  return (
    <div ref={mapArea} className="office-map-content" id="mapa-oficinas">
      {loadNative && mapsKey && mapId && (
        <Script
          id="office-google-maps"
          src={`https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(mapsKey)}&loading=async&libraries=maps,marker&language=es&region=CL`}
          onReady={() => {
            void Promise.all([
              customElements.whenDefined("gmp-map"),
              customElements.whenDefined("gmp-advanced-marker"),
            ]).then(() => setNativeReady(true));
          }}
        />
      )}
      {nativeReady ? createElement(
        "gmp-map",
        { center: "-33.45377345,-70.63101545", zoom: "16", "map-id": mapId, "aria-label": "Google Maps: oficinas de Santiago y Ñuñoa" },
        offices.map((office) => createElement(
          "gmp-advanced-marker",
          {
            key: office.name,
            position: office.position,
            title: `${office.name}: ${office.street}`,
            "gmp-clickable": true,
            "ongmp-click": () => selectOffice(office),
          },
          <span className="office-pin office-pin-map" data-selected={office === activeOffice} aria-hidden="true" />,
        )),
      ) : (
        <iframe
          title={`Google Maps: oficina de ${activeOffice.name}`}
          src={`https://www.google.com/maps?q=${query}&z=17&hl=es&output=embed`}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      )}
    </div>
  );
}

export function ContactOffices() {
  const [activeOffice, setActiveOffice] = useState<Office>(offices[0]);
  const mapQuery = encodeURIComponent(activeOffice.mapQuery);

  return (
    <section id="oficinas" className="contact-office" aria-labelledby="oficinas-titulo">
      <div className="podcast-wrap">
        <div className="office-heading">
          <p className="section-eyebrow">Dónde estamos</p>
          <h2 id="oficinas-titulo">Visítanos en nuestras oficinas</h2>
          <p>Atención presencial en Santiago y Ñuñoa, y atención telemática.</p>
        </div>

        <div className="office-layout">
          <div className="office-card">
            <h3>Direcciones</h3>
            <ul className="office-addresses">
              {offices.map((office) => (
                <li key={office.name}>
                  <strong>{office.name}</strong>
                  <span>{office.street}</span>
                </li>
              ))}
            </ul>

            <div className="office-amenities">
              <div>
                <NavigationArrow aria-hidden="true" />
                <h3>Buena conectividad</h3>
                <p>Cerca del Metro Irarrázaval.</p>
              </div>
              <div>
                <Car aria-hidden="true" />
                <h3>Estacionamiento</h3>
                <p>Sin costo para tu visita.</p>
              </div>
            </div>

            <div className="office-hours">
              <h3><Clock aria-hidden="true" /> Horarios de atención</h3>
              <dl>
                <div><dt>Presencial</dt><dd>Lunes a viernes, 09:00 a 20:00</dd></div>
                <div><dt>Telemática</dt><dd>Todos los días, 08:00 a 20:00</dd></div>
              </dl>
            </div>

            <p className="office-appointment">
              <CalendarCheck aria-hidden="true" /> Toda atención es previa cita
            </p>

            <div className="office-socials">
              <h3>Redes sociales</h3>
              <SocialLinks variant="names" />
              <a className="office-email" href={`mailto:${contactDetails.email}`}>
                <EnvelopeSimple aria-hidden="true" /> {contactDetails.email}
              </a>
            </div>
          </div>

          <div className="office-map">
            <div className="office-map-selector" role="group" aria-label="Elegir oficina en el mapa">
              {offices.map((office) => (
                <button
                  key={office.name}
                  type="button"
                  aria-pressed={office === activeOffice}
                  aria-controls="mapa-oficinas"
                  onClick={() => setActiveOffice(office)}
                >
                  <span className="office-pin" aria-hidden="true" /> {office.name}
                </button>
              ))}
            </div>
            <OfficeMap activeOffice={activeOffice} selectOffice={setActiveOffice} />
            <div className="office-map-actions">
              <a
                className="podcast-secondary"
                href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Abrir en Google Maps <ArrowUpRight size={17} aria-hidden="true" />
                <span className="sr-only">(abre en otra pestaña)</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
