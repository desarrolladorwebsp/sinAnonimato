type SponsorBrand = {
  name: string;
  logo: string;
  href: string;
};

type Sponsor = SponsorBrand & {
  image: string;
  description: string;
  logoTone?: "dark";
  stripLogo?: string;
};

export const sponsorImageFolder = "/images/auspiciadores/";

export const sponsors: readonly Sponsor[] = [
  {
    name: "Isapres Premium",
    logo: "isapres-premium.webp",
    image: "santiago.webp",
    description: "Explora opciones de planes de salud.",
    href: "https://www.isaprespremium.cl/",
  },
  {
    name: "Cotízalo Antes",
    logo: "cotizalo-antes.avif",
    image: "comparar.webp",
    description: "Compara opciones antes de elegir.",
    href: "https://www.cotizaloantes.cl/",
  },
  {
    name: "TuPromesa.cl",
    logo: "logo-tu-promesa-cl.webp",
    stripLogo: "logo-tu-promesa-cl-blanco.webp",
    image: "tupromesa-construccion.webp",
    description: "Reporta atrasos o incumplimientos inmobiliarios.",
    href: "https://tupromesa.cl/",
    logoTone: "dark",
  },
];

export const sponsorBrands: readonly SponsorBrand[] = [
  ...sponsors.map(({ name, logo, stripLogo, href }) => ({ name, logo: stripLogo ?? logo, href })),
  {
    name: "SmartPro",
    logo: "logo-smartpro.png",
    href: "https://smartpro.cl/",
  },
];
