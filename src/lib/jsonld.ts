import { discordUrl, site } from "@/lib/site";
import { canonicalFor } from "@/config/site";

type JsonLd = Record<string, unknown>;

const pageNames: Record<string, string> = {
  "/geschichte/": "Geschichte",
  "/event/": "Community-Events",
  "/gameserver/": "Gameserver",
  "/impressum/": "Impressum",
  "/datenschutz/": "Datenschutz",
  "/minecraft/": "GAMING GILDE Minecraft-Server",
  "/minecraft/serverinfos/": "Serverinfos",
  "/minecraft/befehle/": "Befehle",
  "/minecraft/regeln/": "Regeln",
  "/minecraft/tutorial/": "Tutorial",
  "/minecraft/voten/": "Voten",
  "/minecraft/statistiken/": "Statistiken",
};

const minecraftUrl = canonicalFor("/minecraft/");
const organization = { "@id": `${site.url}/#organization` };
const server = { "@id": `${minecraftUrl}#server` };

//Organization JSON-LD (für Brand/Publisher).
export function buildOrganizationJsonLd(): JsonLd {
  return {
    "@type": "Organization",
    "@id": `${site.url}/#organization`,
    name: site.name,
    url: site.url,
    description: site.description,
    logo: {
      "@type": "ImageObject",
      url: new URL(site.logoPath, site.url).href,
    },
    sameAs: [...site.sameAs],
    areaServed: {
      "@type": "Place",
      name: "Deutschsprachiger Raum",
    },
    knowsAbout: [
      "Gaming-Community",
      "Discord-Community",
      "Gameserver",
      "Minecraft Vanilla SMP",
      "Survival Games",
      "Community-Events",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "Kontakt",
      email: "info@gaming-gilde.org",
      url: discordUrl,
      availableLanguage: "de",
    },
  };
}

// WebSite JSON-LD (die Website als Entity).
export function buildWebSiteJsonLd(): JsonLd {
  return {
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    url: site.url,
    name: site.name,
    description: site.description,
    inLanguage: site.locale,
    publisher: organization,
  };
}

// WebPage JSON-LD (pro Seite / Route).
export function buildWebPageJsonLd(args: {
  path: string; // z.B. "/gameserver"
  title: string;
  description?: string;
}): JsonLd {
  const url = canonicalFor(args.path);
  return {
    "@type": url === canonicalFor("/geschichte/") ? "AboutPage" : "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: args.title,
    description: args.description ?? site.description,
    isPartOf: { "@id": `${site.url}/#website` },
    inLanguage: site.locale,
    publisher: organization,
    about: url.startsWith(minecraftUrl) ? server : organization,
    ...(url === minecraftUrl && { mainEntity: server }),
    ...(url === canonicalFor("/minecraft/tutorial/") && { mainEntity: { "@id": `${url}#howto` } }),
    ...(args.path !== "/" ? { breadcrumb: { "@id": `${url}#breadcrumb` } } : {}),
  };
}

// BreadcrumbList JSON-LD (pro Seite).
export function buildBreadcrumbJsonLd(args: {
  items: Array<{ name: string; path: string }>;
}): JsonLd {
  return {
    "@type": "BreadcrumbList",
    "@id": `${canonicalFor(args.items.at(-1)?.path ?? "/")}#breadcrumb`,
    itemListElement: args.items.map((it, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: it.name,
      item: canonicalFor(it.path),
    })),
  };
}

// Gemeinsamer Graph für die Website und die aktuelle Seite.
export function buildGraphJsonLd(nodes: JsonLd[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@graph": nodes,
  };
}

// Standard-Graph für alle Seiten (global).
export function buildDefaultJsonLdGraph(args?: {
  path?: string;
  title?: string;
  description?: string;
}): JsonLd {
  const path = new URL(canonicalFor(args?.path ?? "/")).pathname;
  const title = args?.title ?? site.name;
  const nodes = [
    buildOrganizationJsonLd(),
    buildWebSiteJsonLd(),
    buildWebPageJsonLd({
      path,
      title,
      description: args?.description ?? site.description,
    }),
  ];

  if (path.startsWith("/minecraft/")) {
    nodes.push({
      "@type": "GameServer",
      ...server,
      name: "Minecraft-Server",
      url: minecraftUrl,
      game: { "@type": "VideoGame", name: "Minecraft" },
      description:
        "Deutschsprachiger Survival-Server der GAMING GILDE für Java und Bedrock mit einer dauerhaften Hauptwelt.",
    });
  }

  if (path !== "/") {
    const items = [{ name: "Startseite", path: "/" }];
    if (path.startsWith("/minecraft/") && path !== "/minecraft/") {
      items.push({ name: pageNames["/minecraft/"], path: "/minecraft/" });
    }
    items.push({ name: pageNames[path] ?? title, path });
    nodes.push(buildBreadcrumbJsonLd({ items }));
  }

  return buildGraphJsonLd(nodes);
}
