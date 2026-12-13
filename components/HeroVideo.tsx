"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Vídeo de fundo do site inteiro. Toca SEMPRE, inclusive em computadores com as animações do
// sistema desligadas (comum em PCs de escritório e máquinas virtuais).
// Garante mudo + play() por código e tenta de novo a cada toque, clique, tecla ou rolagem.
// Se /hero-leve.mp4 e /hero.mp4 não existirem, nada aparece.
export default function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const inicio = usePathname() === "/";

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    const tocar = () => { v.play().catch(() => { /* bloqueado: tenta no próximo toque */ }); };
    tocar();
    v.addEventListener("loadeddata", tocar);
    v.addEventListener("canplay", tocar);
    const evs = ["pointerdown", "click", "touchstart", "keydown", "wheel", "scroll", "visibilitychange"] as const;
    const retomar = () => {
      if (v.paused) tocar();
    };
    evs.forEach((e) => (e === "visibilitychange" ? document : window).addEventListener(e, retomar, { passive: true }));
    // se o navegador pausar sozinho (economia de energia), tenta retomar
    v.addEventListener("pause", retomar);
    return () => {
      v.removeEventListener("loadeddata", tocar);
      v.removeEventListener("canplay", tocar);
      v.removeEventListener("pause", retomar);
      evs.forEach((e) => (e === "visibilitychange" ? document : window).removeEventListener(e, retomar));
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
