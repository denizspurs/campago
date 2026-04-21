"use client";

import { useEffect } from "react";

/**
 * Kullanıcı sekmeyi bıraktığında tab başlığını yumuşak bir "bizi unutma"
 * yazı dizisine çevirir (typewriter efekti). Sekmeye geri dönüldüğünde
 * orijinal başlık hiç kaybolmadan geri yüklenir.
 */
const MESSAGES = [
  "👋 Kaçma, gel...",
  "🚐 Yol seni bekliyor",
  "🏕️ Bir kaçamak?",
  "⚡ Campago seni unutmadı"
];

const TYPE_INTERVAL_MS = 110;
const PAUSE_BETWEEN_MS = 1600;

export default function TabTitleEffect() {
  useEffect(() => {
    if (typeof document === "undefined") return;

    let originalTitle = document.title;
    let timer: ReturnType<typeof setInterval> | undefined;
    let msgIndex = 0;
    let charIndex = 0;
    let pauseUntil = 0;

    function tick() {
      const now = Date.now();
      if (now < pauseUntil) return;

      const msg = MESSAGES[msgIndex];
      if (charIndex < msg.length) {
        charIndex++;
        document.title = msg.slice(0, charIndex);
      } else {
        pauseUntil = now + PAUSE_BETWEEN_MS;
        msgIndex = (msgIndex + 1) % MESSAGES.length;
        charIndex = 0;
      }
    }

    function onVisibilityChange() {
      if (document.hidden) {
        originalTitle = document.title;
        msgIndex = 0;
        charIndex = 0;
        pauseUntil = 0;
        if (timer) clearInterval(timer);
        timer = setInterval(tick, TYPE_INTERVAL_MS);
      } else {
        if (timer) {
          clearInterval(timer);
          timer = undefined;
        }
        document.title = originalTitle;
      }
    }

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (timer) clearInterval(timer);
    };
  }, []);

  return null;
}
