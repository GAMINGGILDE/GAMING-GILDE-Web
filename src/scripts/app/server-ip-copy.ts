export function initServerIpCopy(): () => void {
  const copyButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-copy-ip-inline]"),
  );
  const resetTimers = new Map<HTMLButtonElement, number>();
  const onCopyClick = async (event: MouseEvent): Promise<void> => {
    const button = event.currentTarget;
    if (!(button instanceof HTMLButtonElement)) return;

    const label =
      button.querySelector<HTMLElement>("[data-copy-label]") ??
      button.querySelector<HTMLElement>("[data-copy-ip-inline-label-default]");
    if (!label) return;
    const original = (label.dataset.originalLabel ??= label.textContent.trim());
    const ip = button.dataset.serverIp ?? original;
    if (!ip) return;

    const previousTimer = resetTimers.get(button);
    if (previousTimer !== undefined) window.clearTimeout(previousTimer);

    button.removeAttribute("data-copied");
    button.removeAttribute("data-copy-failed");
    button.setAttribute("aria-label", "Server-IP kopieren");
    label.textContent = original;

    try {
      await navigator.clipboard.writeText(ip);
      button.setAttribute("data-copied", "true");
      button.setAttribute("aria-label", "IP kopiert");
    } catch (error) {
      console.error("Die Server-IP konnte nicht in die Zwischenablage kopiert werden.", error);
      button.setAttribute("data-copy-failed", "true");
      button.setAttribute("aria-label", "Kopieren nicht möglich");
      label.textContent = "Kopieren nicht möglich";
    }

    resetTimers.set(
      button,
      window.setTimeout(() => {
        button.removeAttribute("data-copied");
        button.removeAttribute("data-copy-failed");
        button.setAttribute("aria-label", "Server-IP kopieren");
        label.textContent = original;
        resetTimers.delete(button);
      }, 1800),
    );
  };

  copyButtons.forEach((button) => button.addEventListener("click", onCopyClick));

  return () => {
    copyButtons.forEach((button) => button.removeEventListener("click", onCopyClick));
    resetTimers.forEach((timer) => window.clearTimeout(timer));
  };
}
