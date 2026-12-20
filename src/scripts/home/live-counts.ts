import { parsePlayers, renderPlayers, type Player } from "./players";
import { parseMembers, renderMembers, type DiscordMember } from "./discord-members";

class RateLimitError extends Error {
  readonly waitMs: number;

  constructor(waitMs: number) {
    super("Abruf vorübergehend begrenzt");
    this.waitMs = waitMs;
  }
}

async function readStatus(url: string) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(10000),
    referrerPolicy: "no-referrer",
    cache: "no-store",
  });
  if (response.status === 429) {
    const header = response.headers.get("Retry-After");
    const body = await response.json().catch(() => null);
    const seconds = Number(body?.retry_after);
    const headerMs =
      header && !Number.isFinite(Number(header))
        ? Date.parse(header) - Date.now()
        : Number(header) * 1000;
    throw new RateLimitError(
      Math.max(
        Number.isFinite(headerMs) ? headerMs : 0,
        Number.isFinite(seconds) ? seconds * 1000 : 0,
        0,
      ),
    );
  }
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

function formatCount(value: unknown): string {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    throw new Error("Ungültige Onlinezahl");
  }
  return String(value);
}

async function minecraftCount(address: string) {
  const status = await readStatus("https://api.mcsrvstat.us/3/" + encodeURIComponent(address));
  if (status.online === false) return { value: "Offline" };
  if (status.online !== true) throw new Error("Unbekannter Serverstatus");
  const value = formatCount(status.players?.online);
  return { value, players: parsePlayers(status.players.list).slice(0, Number(value)) };
}

async function discordCount(guild: string, invite: string) {
  try {
    const widget = await readStatus(`https://discord.com/api/guilds/${guild}/widget.json`);
    const value = formatCount(widget.presence_count);
    return { value, members: parseMembers(widget.members).slice(0, Number(value)) };
  } catch (error) {
    if (error instanceof RateLimitError) throw error;
    const data = await readStatus(
      `https://discord.com/api/v10/invites/${encodeURIComponent(invite)}?with_counts=true`,
    );
    if (data.guild?.id !== guild) throw new Error("Falscher Discord-Server", { cause: error });
    return { value: formatCount(data.approximate_presence_count) };
  }
}

type CountResult = {
  value: string;
  players?: Player[];
  members?: DiscordMember[];
};

type CountState = CountResult & {
  fetchedAt: number;
  retryAt: number;
  failures: number;
};

function readCache(key: string, fallback: CountState): CountState {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    if (
      typeof saved?.value === "string" &&
      /^(?:\d+|Offline|—)$/.test(saved.value) &&
      Number.isFinite(saved.fetchedAt) &&
      Number.isFinite(saved.retryAt) &&
      Number.isInteger(saved.failures)
    )
      return {
        ...saved,
        players: parsePlayers(saved.players),
        members: parseMembers(saved.members),
      };
  } catch {
    // Bei gesperrtem Browserspeicher bleibt der Zustand im aktuellen Tab erhalten.
  }
  return fallback;
}

function getCountView(state: CountState, maxAge: number) {
  const age = Date.now() - state.fetchedAt;
  const value = age < 30 * 60_000 ? state.value : "—";
  const stale = value !== "—" && age >= maxAge;
  const online = value !== "Offline" && value !== "—";
  const color = stale ? "loading" : online ? "online" : "error";
  return { value, stale, online, color };
}

type CountView = ReturnType<typeof getCountView>;

function formatLiveNote({ value, stale, online }: CountView, fetchedAt: number) {
  if (value === "—") return "Live-Daten nicht verfügbar";
  if (!stale && !online) return "Server offline";
  const time = new Date(fetchedAt).toLocaleTimeString("de-DE", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return stale ? `Letzter Stand um ${time} Uhr` : `Stand um ${time} Uhr`;
}

function watchCount(
  element: HTMLElement | null,
  tile: "mc-online" | "discord-online",
  key: string,
  load: () => Promise<CountResult>,
  maxAge: number,
  dialog?: HTMLDialogElement | null,
) {
  const section = document.getElementById("live");
  const targets = section?.querySelectorAll<HTMLElement>(`[data-live-count="${tile}"]`);
  const row = section?.querySelector<HTMLElement>(`[data-live-tile="${tile}"]`);
  const note = row?.querySelector<HTMLElement>("[data-live-note-for]");
  const actions = row?.querySelector<HTMLElement>("[data-live-actions-for]");
  const retry = row?.querySelector<HTMLButtonElement>("[data-live-retry]");
  const ping = section?.querySelector<HTMLElement>(`[data-live-indicator="${tile}"]`);
  let retryTimer: number | undefined;
  const status = dialog?.querySelector<HTMLElement>("[data-mc-status]");
  const indicator = dialog?.querySelector<HTMLElement>("[data-live-indicator]");
  let state: CountState = { value: "—", fetchedAt: 0, retryAt: 0, failures: 0 };
  let pending = false;

  const renderRetry = (retry: HTMLButtonElement) => {
    window.clearTimeout(retryTimer);
    const remaining = state.retryAt - Date.now();
    retry.disabled = remaining > 0;
    if (remaining > 0) {
      retry.textContent = "Bitte warten …";
      retryTimer = window.setTimeout(() => {
        retry.disabled = false;
        retry.textContent = "Erneut versuchen";
      }, remaining);
    } else retry.textContent = "Erneut versuchen";
  };

  const renderTile = (view: CountView) => {
    if (!row || !note || !actions || !retry) return;
    const { value, stale, online, color } = view;
    targets?.forEach((target) => {
      target.textContent = value === "Offline" ? "0" : value;
    });
    row.dataset.liveState = stale ? "stale" : online ? "fresh" : "error";
    note.textContent = formatLiveNote(view, state.fetchedAt);
    const showActions = stale || value === "—";
    actions.dataset.visible = String(showActions);
    actions.setAttribute("aria-hidden", String(!showActions));
    renderRetry(retry);
    if (ping) ping.dataset.statusState = color;
    if (tile === "mc-online") renderPlayers(value, online ? (state.players ?? []) : []);
  };

  const renderDialog = ({ value, stale, online, color }: CountView) => {
    if (!status || !indicator) return;
    indicator.dataset.statusState = color;
    if (value === "—") {
      status.textContent = "Spielerzahl derzeit nicht verfügbar.";
    } else {
      const message = online ? `${value} Spieler online` : "Server offline";
      status.textContent = stale ? `Zuletzt bekannter Stand: ${message}` : message;
    }
  };

  const render = () => {
    const view = getCountView(state, maxAge);
    const { value, stale, online } = view;
    if (element) {
      element.textContent = value;
      if (tile === "mc-online") element.toggleAttribute("data-mc-offline", value === "Offline");
      element.title = stale ? "Zuletzt bekannter Stand" : "";
    }
    if (tile === "discord-online") {
      renderMembers(value, online ? (state.members ?? []) : [], stale);
    }
    renderTile(view);
    renderDialog(view);
  };

  const refresh = async () => {
    if (document.hidden || pending || (!element && !dialog?.open)) return;
    state = readCache(key, state);
    const now = Date.now();
    if (state.fetchedAt || state.retryAt) render();
    if (now < state.retryAt || (state.fetchedAt && now - state.fetchedAt < maxAge)) return;

    pending = true;
    try {
      const result = await load();
      state = { ...result, fetchedAt: Date.now(), failures: 0, retryAt: 0 };
    } catch (error) {
      const backoff = Math.min(30_000 * 2 ** state.failures, 15 * 60_000);
      const wait = error instanceof RateLimitError ? Math.max(backoff, error.waitMs) : backoff;
      state = { ...state, failures: state.failures + 1, retryAt: Date.now() + wait };
    } finally {
      pending = false;
    }
    render();
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Der lokale Zustand gilt weiterhin für die nächste Tab-Rückkehr.
    }
  };
  void refresh();
  retry?.addEventListener("click", refresh);
  const onToggle = () => {
    if (dialog?.open) void refresh();
  };
  dialog?.addEventListener("toggle", onToggle);
  document.addEventListener("visibilitychange", refresh);
  return () => {
    window.clearTimeout(retryTimer);
    retry?.removeEventListener("click", refresh);
    dialog?.removeEventListener("toggle", onToggle);
    document.removeEventListener("visibilitychange", refresh);
  };
}

export function initLiveCounts() {
  const mc = document.querySelector<HTMLElement>("[data-home] [data-mc-online]");
  const discord = document.querySelector<HTMLElement>("[data-discord-online]");
  const dialog = document.querySelector<HTMLDialogElement>("#join-modal");
  const address = mc?.dataset.mcOnline || dialog?.dataset.serverAddress;
  const guild = discord?.dataset.discordOnline;
  const invite = discord?.dataset.invite;
  const stopMinecraft =
    address &&
    watchCount(mc, "mc-online", `gg:mc:${address}`, () => minecraftCount(address), 300_000, dialog);
  const stopDiscord =
    discord &&
    guild &&
    invite &&
    watchCount(
      discord,
      "discord-online",
      `gg:discord:v2:${guild}`,
      () => discordCount(guild, invite),
      60_000,
    );
  return () => {
    if (stopMinecraft) stopMinecraft();
    if (stopDiscord) stopDiscord();
  };
}
