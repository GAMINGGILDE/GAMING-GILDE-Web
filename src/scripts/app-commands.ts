import { setSoftVisibility } from "./app/motion/visibility";

export function initCommandSearch(): void {
  const root = document.querySelector("[data-commands]");
  const input = root?.querySelector<HTMLInputElement>("#commandSearch");
  const clear = root?.querySelector<HTMLButtonElement>("[data-command-search-clear]");
  const empty = root?.querySelector<HTMLElement>("[data-empty]");
  if (!root || !input || !clear || !empty) return;

  const categories = Array.from(root.querySelectorAll<HTMLDetailsElement>("[data-category]"));
  const apply = () => {
    const query = input.value.trim().toLowerCase();
    clear.classList.toggle("mg-search-clear--hidden", !input.value);
    clear.disabled = !input.value;
    let total = 0;

    for (const category of categories) {
      let matches = 0;
      for (const item of category.querySelectorAll<HTMLElement>("[data-command]")) {
        const visible = (item.dataset.search ?? "").toLowerCase().includes(query);
        setSoftVisibility(item, visible);
        if (visible) matches++;
      }
      setSoftVisibility(category, matches > 0);
      if (matches) category.open = true;
      total += matches;
    }
    empty.hidden = total > 0;
  };

  input.addEventListener("input", apply);
  clear.addEventListener("click", () => {
    input.value = "";
    apply();
    input.focus();
  });
  apply();
}
