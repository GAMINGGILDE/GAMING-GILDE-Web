export const discordInviteCode = "qJUz5R9jV3";
export const discordUrl = "https://discord.gg/" + discordInviteCode;

//Für JSON-LD (Structured Data) sollten URLs i. d. R. absolut sein.
export const site = {
  name: "GAMING GILDE",
  url: "https://gaming-gilde.org",
  description:
    "Die GAMING GILDE ist eine deutschsprachige Gaming-Community für gemeinsames Spielen, Austausch auf Discord, Community-Events und Gameserver.",
  locale: "de",

  //Stabiler Logo-Pfad (liegt in /public), damit er auch in JSON-LD genutzt werden kann.
  logoPath: "/logo.svg",
  socialImagePath: "/mg-logo-full.png",

  //Social-Profile (sameAs). Bitte nur echte, öffentlich erreichbare Profile eintragen.
  sameAs: [
    "https://www.youtube.com/@Gaming-Gilde",
    "https://www.twitch.tv/gaming_gilde",
    "https://www.tiktok.com/@gaminggilde",
    discordUrl,
  ],
} as const;
