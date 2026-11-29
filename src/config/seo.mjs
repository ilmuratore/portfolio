import { siteConfig } from "./site.js";

const openGraphImage = `${siteConfig.url}/opengraph-image.png`;
const twitterImage = `${siteConfig.url}/twitter-image.png`;

/** Metadati social specifici per URL; i PNG sono preparati dall'export GitHub Pages. */
export function socialMetadata({ title, description, path }) {
  if (!path.startsWith("/") || !path.endsWith("/")) {
    throw new Error("Il percorso SEO deve iniziare e terminare con /.");
  }
  const url = siteConfig.url + path;
  return {
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      siteName: siteConfig.name,
      title,
      description,
      url,
      images: [{ url: openGraphImage, width: 1200, height: 630, alt: `Portfolio di ${siteConfig.name}` }]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [twitterImage]
    }
  };
}
