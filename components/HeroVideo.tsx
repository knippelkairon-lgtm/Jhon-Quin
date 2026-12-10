"use client";
import { useState } from "react";

// Vídeo de fundo. Se o arquivo /hero.mp4 não existir, nada aparece.
export default function HeroVideo() {
  const [ok, setOk] = useState(true);
  if (!ok) return null;
  return (
    <div className="h-video" aria-hidden>
      <video autoPlay muted loop playsInline preload="auto" onError={() => setOk(false)}>
        <source src="/hero.mp4" type="video/mp4" />
      </video>
      <div className="h-video-ov" />
    </div>
  );
}
