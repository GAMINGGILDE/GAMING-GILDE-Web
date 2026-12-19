export type DiscordMember = { username: string; avatar_url?: string };

export function parseMembers(input: unknown): DiscordMember[] {
  if (!Array.isArray(input)) return [];
  const members: DiscordMember[] = [];
  for (const item of input.slice(0, 100)) {
    if (typeof item?.username !== "string" || !item.username.trim()) continue;
    const avatar = item.avatar_url;
    members.push({
      username: item.username.trim(),
      avatar_url:
        typeof avatar === "string" && avatar.startsWith("https://cdn.discordapp.com/")
          ? avatar
          : undefined,
    });
  }
  return members.sort((a, b) =>
    a.username.localeCompare(b.username, "de", { sensitivity: "base" }),
  );
}

export function renderMembers(value: string, members: DiscordMember[], stale: boolean) {
  const list = document.querySelector<HTMLElement>("[data-discord-members]");
  const note = document.querySelector<HTMLElement>("[data-discord-note]");
  if (!list || !note) return;

  let message = "";
  if (value === "—") message = "Discord-Daten derzeit nicht verfügbar.";
  else if (value === "0") message = "Zurzeit ist niemand online.";
  else if (!members.length) message = "Spielernamen derzeit nicht verfügbar.";
  else if (members.length < Number(value))
    message = `${members.length} von ${value} Spielern angezeigt.`;
  if (stale) message = "Zuletzt bekannter Stand. " + message;
  note.textContent = message;
  note.hidden = !message;

  const rows = members.map(({ username, avatar_url }) => {
    const row = document.createElement("li");
    row.className = "flex items-center gap-3 py-2 text-sm";
    const avatar = document.createElement("span");
    avatar.className =
      "grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-white/10 text-primaryHover";
    avatar.setAttribute("aria-hidden", "true");
    const initial = Array.from(username)[0].toUpperCase();
    avatar.textContent = initial;
    if (avatar_url) {
      const image = document.createElement("img");
      image.alt = "";
      image.loading = "lazy";
      image.referrerPolicy = "no-referrer";
      image.onerror = () => {
        avatar.textContent = initial;
      };
      image.src = avatar_url;
      avatar.replaceChildren(image);
    }
    const name = document.createElement("bdi");
    name.className = "min-w-0 break-all";
    name.textContent = username;
    row.append(avatar, name);
    return row;
  });
  list.replaceChildren(...rows);
}
