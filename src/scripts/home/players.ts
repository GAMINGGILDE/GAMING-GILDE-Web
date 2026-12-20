export type Player = { name: string; uuid?: string };

export function parsePlayers(list: unknown): Player[] {
  if (!Array.isArray(list)) return [];
  const players: Player[] = [];
  for (const item of list) {
    const name = typeof item === "string" ? item : item?.name;
    if (typeof name !== "string" || !/^[a-zA-Z0-9_]{1,16}$/.test(name)) continue;
    const uuid =
      typeof item.uuid === "string" &&
      /^[a-f0-9]{8}(?:-?[a-f0-9]{4}){3}-?[a-f0-9]{12}$/i.test(item.uuid)
        ? item.uuid
        : undefined;
    players.push({ name, uuid });
  }
  return players;
}

function playerChip({ name, uuid }: Player) {
  const chip = document.createElement("span");
  chip.className = "mg-pill cursor-default";
  const id = uuid?.replaceAll("-", "") ?? name;
  const avatar = document.createElement("img");
  avatar.alt = "";
  avatar.className = "h-6 w-6 rounded-full";
  avatar.loading = "lazy";
  avatar.referrerPolicy = "no-referrer";
  avatar.onerror = () => {
    avatar.onerror = () => avatar.remove();
    avatar.src = `https://mc-heads.net/avatar/${id}/48`;
  };
  avatar.src = `https://crafthead.net/helm/${id}/48`;
  const label = document.createElement("span");
  label.textContent = name;
  chip.append(avatar, label);
  return chip;
}

export function renderPlayers(value: string, players: Player[]) {
  const mount = document.getElementById("player-list");
  if (!mount) return;
  if (!players.length) {
    const message = document.createElement("p");
    message.className = "text-sm text-muted";
    switch (value) {
      case "Offline":
        message.textContent = "Server derzeit offline.";
        break;
      case "—":
        message.textContent = "Spielerliste derzeit nicht verfügbar.";
        break;
      case "0":
        message.textContent = "Keine Spieler online.";
        break;
      default:
        message.textContent = `${value} Spieler online. Spielernamen derzeit nicht verfügbar.`;
    }
    mount.replaceChildren(message);
    return;
  }
  const group = document.createElement("div");
  group.className = "flex flex-wrap items-start justify-start gap-2";
  const label = document.createElement("div");
  label.className = "text-xs font-medium text-muted mr-2";
  label.textContent =
    players.length < Number(value)
      ? `Spieler online (${players.length} von ${value} Namen verfügbar):`
      : "Spieler online:";
  group.append(label, ...players.map(playerChip));
  mount.replaceChildren(group);
}
