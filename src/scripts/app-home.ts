/* Home-spezifisches Verhalten: Einmal pro Mount initialisieren und Cleanup zurueckgeben. */

import { initServerIpCopy } from "./app/server-ip-copy";
import { initHomeGallery } from "./home/gallery";
import { initLiveCounts } from "./home/live-counts";
import { initHomeQuickNav } from "./home/quick-nav";
import { initHomeWorldAge } from "./home/world-age";

export function initHomeApp(): () => void {
  const stopGallery = initHomeGallery();
  const stopCounts = initLiveCounts();
  const stopQuickNav = initHomeQuickNav();
  initHomeWorldAge();

  const stopCopy = initServerIpCopy();
  const gameServerCopyAlert = document.querySelector<HTMLElement>("[data-gameserver-copy-alert]");
  let gameServerCopyAlertTimer: number | undefined;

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
    stopCounts();
    stopQuickNav();
    stopCopy();
    document.removeEventListener("click", onGameServerClick);
    if (gameServerCopyAlertTimer !== undefined) {
      window.clearTimeout(gameServerCopyAlertTimer);
    }
  };
}
