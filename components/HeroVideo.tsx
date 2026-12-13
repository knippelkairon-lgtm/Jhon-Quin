"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Vídeo de fundo do site inteiro, bem fraco. Se /hero.mp4 não existir, nada aparece.
// Garante mudo + play() por código (alguns navegadores só liberam o autoplay assim) e
// tenta de novo no primeiro toque/rolagem. Com "menos animações" ligado no sistema,
// mostra só o primeiro quadro, parado.
export default function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const inicio = usePathname() === "/";

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    const reduz = window.matchMedia("(prefers-reduced-motion: reduce)");
    const tocar = () => {
      if (reduz.matches) { v.pause(); return; }
      v.play().catch(() => { /* bloqueado: tenta no próximo toque */ });
    };
    tocar();
    v.addEventListener("loadeddata", tocar);
    const evs = ["pointerdown", "click", "touchstart", "keydown", "wheel", "scroll"] as const;
    const retomar = () => {
      tocar();
      if (!v.paused) evs.forEach((e) => window.removeEventListener(e, retomar));
    };
    evs.forEach((e) => window.addEventListener(e, retomar, { passive: true }));
    return () => {
      v.removeEventListener("loadeddata", tocar);
      evs.forEach((e) => window.removeEventListener(e, retomar));
    };
  }, []);

  return (
    <div className={`bg-video ${inicio ? "" : "bg-soft"}`} aria-hidden>
      <video ref={ref} autoPlay muted loop playsInline preload="auto" disablePictureInPicture>
        <source src="/hero-leve.mp4" type="video/mp4" />
        <source src="/hero.mp4" type="video/mp4" />
      </video>
    </div>
  );
}
