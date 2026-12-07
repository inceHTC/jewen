import type { MetadataRoute } from "next";

/** "Ana ekrana ekle" ile uygulama gibi (tarayıcı çubuğu olmadan) açılması için */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Jewen | Altın ve pırlanta takılar",
    short_name: "Jewen",
    description: "Sertifikalı pırlanta ve 14, 18, 22 ayar altın takılar.",
    lang: "tr",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
