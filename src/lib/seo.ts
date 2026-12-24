import { org } from "@/lib/site-content";

export const SITE_URL = org.domain;

export function pageMeta(opts: {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
}) {
  const url = `${SITE_URL}${opts.path === "/" ? "/" : opts.path}`;
  const image = opts.image ?? org.ogImage;
  return {
    meta: [
      { title: opts.title },
      { name: "description", content: opts.description },
      { property: "og:title", content: opts.title },
      { property: "og:description", content: opts.description },
      { property: "og:type", content: opts.type ?? "website" },
      { property: "og:url", content: url },
      { property: "og:image", content: image },
      { property: "og:site_name", content: org.name },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: opts.title },
      { name: "twitter:description", content: opts.description },
      { name: "twitter:image", content: image },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

export function orgJsonLd() {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "NGO",
    name: org.name,
    url: org.domain,
    logo: `${org.domain}/orvellalogo.png`,
    email: org.email,
    telephone: "+1-404-465-3805",
    description: org.tagline,
    address: {
      "@type": "PostalAddress",
      streetAddress: "General Delivery",
      addressLocality: "Washington",
      addressRegion: "DC",
      postalCode: "20001",
      addressCountry: "US",
    },
    sameAs: [
      "https://www.facebook.com/orvellacares",
      "https://www.instagram.com/orvellacares",
      "https://x.com/orvellacares",
      "https://www.linkedin.com/company/orvellacares",
    ],
  });
}
