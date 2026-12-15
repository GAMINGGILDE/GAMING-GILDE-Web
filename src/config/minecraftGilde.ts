import { siteUrl } from "./site";
import logoImage from "../assets/images/branding/logo.webp";

// Zentrale Projekt-Konfiguration
// Ziel: Strings (URLs, IP, Minecraft-Version) nicht über das Projekt verteilen,
// sondern an einer Stelle pflegen.

const externalLinks = {
  discord: "https://discord.gaming-gilde.org",
  gamingGilde: "https://gaming-gilde.org",
  map: "https://map.minecraft-gilde.de",
  status: "https://stats.uptimerobot.com/OnyzM9GmG2",
} as const;

const communityListings = {
  minecraftServerEu: {
    profileUrl: "https://minecraft-server.eu/server/index/2321D/",
    voteUrl: "https://minecraft-server.eu/vote/index/2321D",
  },
  minecraftServerlistNet: {
    profileUrl: "https://www.minecraft-serverlist.net/server/59253",
    voteUrl: "https://www.minecraft-serverlist.net/vote/59253",
  },
  serverlisteNet: {
    profileUrl: "https://serverliste.net/server/5142",
    voteUrl: "https://serverliste.net/vote/5142",
  },
} as const;

const brandConfig = {
  siteUrl,
  name: "Minecraft Gilde",
  alternateName: "Minecraft Gilde - Vanilla SMP (DE)",
  defaultMetaDescription:
    "Minecraft Gilde - Langzeitwelt ohne Hauptwelt-Reset. Fair ohne Pay-to-Win. Vanilla+ Komfort.",
  websiteDescription:
    "Deutscher Minecraft Vanilla SMP Server mit Survival & Freebuild - dauerhafte Hauptwelt ohne Reset, ohne Pay2Win, Community-first.",
  logo: {
    path: logoImage.src,
    width: logoImage.width,
    height: logoImage.height,
    alt: "Minecraft Gilde",
  },
  sameAs: [
    externalLinks.discord,
    communityListings.minecraftServerEu.profileUrl,
    communityListings.minecraftServerlistNet.profileUrl,
    communityListings.serverlisteNet.profileUrl,
  ],
} as const;

const legalConfig: {
  name: string;
  addressSupplement: string;
  street: string;
  postalCode: string;
  city: string;
  country: string;
  email: string;
  phone?: string;
} = {
  name: "",
  addressSupplement: "",
  street: "",
  postalCode: "",
  city: "",
  country: "",
  email: "",
  phone: undefined,
} as const;

const defaultApiOrigin = "/api";
const envApiOrigin = import.meta.env.PUBLIC_API_ORIGIN;
const apiOrigin = (envApiOrigin ?? defaultApiOrigin).replace(/\/+$/, "");

export const minecraftGilde = {
  brand: brandConfig,
  legal: legalConfig,
  serverIp: "minecraft-gilde.de",
  minecraftVersion: "26.3",
  server: {
    description:
      "Deutschsprachiger Minecraft-Java-Server mit Vanilla SMP, Survival und Freebuild. Langzeitwelt ohne Hauptwelt-Reset und ohne Pay2Win, mit Grundstücksschutz und separaten Farmwelten.",
    edition: "Java Edition",
    software: "Paper",
    gameMode: "Vanilla-SMP, Survival & Freebuild",
    payToWin: false,
    mainWorldReset: false,
    mainWorldSince: "Februar 2024",
    longTermWorld: true,
    claims: true,
    resourceWorlds: true,
    resourceWorldResets: true,
    whitelist: false,
    port: 25565,
  },
  apiOrigin,

  organization: {
    name: "Gaming Gilde",
    url: externalLinks.gamingGilde,
  },

  // Optional: Link zum GitHub-Repository (wird im Footer angezeigt)
  // Beispiel: 'https://github.com/<user>/<repo>'
  repoUrl: "https://github.com/GAMINGGILDE/GAMING-GILDE-Web",

  discord: {
    url: externalLinks.discord,
    guildId: "1219625244906754093",
    inviteCode: "gCNfmWKFSp",
  },

  mapUrl: externalLinks.map,
  statusUrl: externalLinks.status,

  voting: {
    minecraftServerEuVoteUrl: communityListings.minecraftServerEu.voteUrl,
    minecraftServerlistNetVoteUrl: communityListings.minecraftServerlistNet.voteUrl,
    serverlisteNetVoteUrl: communityListings.serverlisteNet.voteUrl,
  },
} as const;

// Wird im Browser ueber data-* Attribute am <html>-Element genutzt (ohne sensible Daten).
export const browserAppConfig = {
  serverIp: minecraftGilde.serverIp,
  discordGuildId: minecraftGilde.discord.guildId,
  discordInvite: minecraftGilde.discord.url,
  discordInviteCode: minecraftGilde.discord.inviteCode,
  dynmapUrl: minecraftGilde.mapUrl,
  statusUrl: minecraftGilde.statusUrl,
} as const;
