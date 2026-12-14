/* Home-spezifisches Verhalten: Einmal pro Mount initialisieren und Cleanup zurueckgeben. */

import { initHomeGallery } from "./home/gallery";
import { initHomeQuickNav } from "./home/quick-nav";
import { initHomeWorldAge } from "./home/world-age";

export function initHomeApp(): () => void {
  const stopGallery = initHomeGallery();
  const stopQuickNav = initHomeQuickNav();
  initHomeWorldAge();

  const copyButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-copy-ip-inline]"),
  );
  const resetTimers = new Map<HTMLButtonElement, number>();
  const gameServerCopyAlert = document.querySelector<HTMLElement>("[data-gameserver-copy-alert]");
  let gameServerCopyAlertTimer: number | undefined;

  const onCopyClick = async (event: MouseEvent): Promise<void> => {
    const button = event.currentTarget;
    if (!(button instanceof HTMLButtonElement)) return;

    const label = button.querySelector<HTMLElement>("[data-copy-ip-inline-label-default]");
    const ip = label?.textContent?.trim();
    if (!label || !ip) return;

    const previousTimer = resetTimers.get(button);
    if (previousTimer !== undefined) window.clearTimeout(previousTimer);

    button.removeAttribute("data-copied");
    button.removeAttribute("data-copy-failed");
    button.setAttribute("aria-label", "Server-IP kopieren");
    label.textContent = ip;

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
        label.textContent = ip;
        resetTimers.delete(button);
      }, 1800),
    );
  };

  copyButtons.forEach((button) => button.addEventListener("click", onCopyClick));

  const onCopyTriggerClick = (event: MouseEvent): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const trigger = target.closest("[data-copy-ip-trigger]");
    const copyButton = trigger
      ?.closest(".my-5")
      ?.querySelector<HTMLButtonElement>("[data-copy-ip-inline]");
    copyButton?.click();
  };

  document.addEventListener("click", onCopyTriggerClick);

  const onGameServerClick = async (event: MouseEvent): Promise<void> => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const copyTarget = target.closest<HTMLElement>("[data-copy-value]");
    if (copyTarget) {
      event.preventDefault();
      const value = copyTarget.getAttribute("data-copy-value");
      if (!value) return;

      try {
        await navigator.clipboard.writeText(value);
        if (gameServerCopyAlert) {
          gameServerCopyAlert.classList.remove("hidden");
          if (gameServerCopyAlertTimer !== undefined) {
            window.clearTimeout(gameServerCopyAlertTimer);
          }
          gameServerCopyAlertTimer = window.setTimeout(() => {
            gameServerCopyAlert.classList.add("hidden");
          }, 3000);
        }
      } catch (error) {
        console.error("Die Gameserver-Adresse konnte nicht kopiert werden.", error);
      }
      return;
    }

    const link = target.closest<HTMLAnchorElement>("a[href]");
    if (link && !link.hasAttribute("data-gameserver-modal-trigger")) return;

    const trigger = target.closest<HTMLElement>("[data-gameserver-modal-trigger]");
    if (trigger) {
      event.preventDefault();
      const modalId = trigger.getAttribute("data-gameserver-modal-trigger");
      const modal = modalId ? document.getElementById(modalId) : null;
      if (!modal) return;
      modal.classList.remove("hidden");
      modal.classList.add("flex");
      modal.setAttribute("aria-hidden", "false");
      return;
    }

    const closeButton = target.closest<HTMLElement>("[data-gameserver-modal-close]");
    const modal = closeButton?.closest<HTMLElement>("[data-gameserver-modal]");
    const backdropModal =
      target instanceof HTMLElement && target.matches("[data-gameserver-modal]") ? target : null;
    const targetModal = modal ?? backdropModal;
    if (!targetModal) return;

    targetModal.classList.add("hidden");
    targetModal.classList.remove("flex");
    targetModal.setAttribute("aria-hidden", "true");
  };

  document.addEventListener("click", onGameServerClick);

  return () => {
    stopGallery();
    stopQuickNav();
    copyButtons.forEach((button) => button.removeEventListener("click", onCopyClick));
    resetTimers.forEach((timer) => window.clearTimeout(timer));
    document.removeEventListener("click", onCopyTriggerClick);
    document.removeEventListener("click", onGameServerClick);
    if (gameServerCopyAlertTimer !== undefined) {
      window.clearTimeout(gameServerCopyAlertTimer);
    }
  };
}
