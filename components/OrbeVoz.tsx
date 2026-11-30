"use client";
import { useEffect, useRef } from "react";

/**
 * Esfera de vidro com ondas de luz por dentro que reagem à voz.
 * Com `stream`, usa o volume real do microfone; sem ele, simula uma pessoa falando (página de vendas).
 */
export default function OrbeVoz({ stream = null, tamanho = 260 }: { stream?: MediaStream | null; tamanho?: number }) {
  const tela = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = tela.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = tamanho * dpr; cv.height = tamanho * dpr;
    ctx.scale(dpr, dpr);
    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Volume real do microfone
    let analisador: AnalyserNode | null = null;
    let audioCtx: AudioContext | null = null;
    let buf: Uint8Array | null = null;
    if (stream) {
      try {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtx = new AC();
        const fonte = audioCtx.createMediaStreamSource(stream);
        analisador = audioCtx.createAnalyser();
        analisador.fftSize = 512;
        fonte.connect(analisador);
        buf = new Uint8Array(analisador.fftSize);
      } catch { analisador = null; }
    }
    const lerVolume = (s: number) => {
      if (analisador && buf) {
        analisador.getByteTimeDomainData(buf as Uint8Array<ArrayBuffer>);
        let soma = 0;
        for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; soma += v * v; }
        return Math.min(1, Math.sqrt(soma / buf.length) * 5);
      }
      if (stream) return 0.05;
      // Simulação: sílabas e pausas entre frases
      const silaba = Math.abs(Math.sin(s * 2 * Math.PI * 3.6) * Math.sin(s * 2 * Math.PI * 1.25 + 1));
      const frase = Math.sin(s * 2 * Math.PI * 0.22) > -0.75 ? 1 : 0.1;
      return Math.min(1, (0.25 + 0.75 * silaba) * frase);
    };

    const T = tamanho, c = T / 2;
    let nivel = 0.1, raf = 0;
    const desenhar = (ms: number) => {
      const s = ms / 1000;
      nivel += (lerVolume(s) - nivel) * 0.12;
      const r = T * 0.34 * (1 + nivel * 0.035);
      ctx.clearRect(0, 0, T, T);

      // Brilho em volta
      const halo = ctx.createRadialGradient(c, c, r * 0.8, c, c, r * 1.45);
      halo.addColorStop(0, `rgba(111, 208, 143, ${0.10 + nivel * 0.22})`);
      halo.addColorStop(1, "rgba(111, 208, 143, 0)");
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(c, c, r * 1.45, 0, Math.PI * 2); ctx.fill();

      // Corpo de vidro
      const corpo = ctx.createRadialGradient(c - r * 0.35, c - r * 0.45, r * 0.1, c, c, r);
      corpo.addColorStop(0, "rgba(235, 248, 238, 0.30)");
      corpo.addColorStop(0.55, "rgba(150, 205, 170, 0.12)");
      corpo.addColorStop(1, "rgba(10, 30, 18, 0.45)");
      ctx.fillStyle = corpo; ctx.beginPath(); ctx.arc(c, c, r, 0, Math.PI * 2); ctx.fill();

      // Ondas de luz por dentro
      ctx.save();
      ctx.beginPath(); ctx.arc(c, c, r * 0.985, 0, Math.PI * 2); ctx.clip();
      const x0 = c - r * 0.92, w = r * 1.84;
      const linhas = 30;
      const amp = r * (0.04 + nivel * 0.30);
      for (let k = 0; k < linhas; k++) {
        const p = k / (linhas - 1);
        const grad = ctx.createLinearGradient(x0, 0, x0 + w, 0);
        grad.addColorStop(0, "rgba(111, 208, 143, 0)");
        grad.addColorStop(0.35, `rgba(120, 220, 160, ${0.25 + 0.5 * (1 - Math.abs(p - 0.5) * 2)})`);
        grad.addColorStop(0.75, `rgba(90, 210, 200, ${0.3 + 0.5 * (1 - Math.abs(p - 0.5) * 2)})`);
        grad.addColorStop(1, "rgba(90, 210, 200, 0)");
        ctx.strokeStyle = grad; ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i <= 64; i++) {
          const u = i / 64, x = x0 + u * w;
          const env = Math.sin(Math.PI * u);
          const y = c + r * 0.06
            + env * amp * Math.sin(u * 5.2 + s * 2.2 + p * 1.6) * (0.65 + 0.35 * Math.sin(s * 1.3 + p * 3))
            + env * amp * 0.35 * Math.sin(u * 11 - s * 3.1 + p * 2.4)
            + (p - 0.5) * r * 0.10 * env;
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      // Névoa suave acima das ondas (profundidade), sem borda marcada
      const veu = ctx.createRadialGradient(c, c - r * 0.18, 0, c, c - r * 0.18, r * 0.9);
      veu.addColorStop(0, "rgba(225, 242, 232, 0.10)");
      veu.addColorStop(1, "rgba(225, 242, 232, 0)");
      ctx.fillStyle = veu; ctx.fillRect(c - r, c - r, r * 2, r * 2);
      ctx.restore();

      // Reflexo e borda
      const reflexo = ctx.createRadialGradient(c - r * 0.25, c - r * 0.62, 0, c - r * 0.25, c - r * 0.62, r * 0.55);
      reflexo.addColorStop(0, "rgba(255, 255, 255, 0.28)");
      reflexo.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = reflexo; ctx.beginPath(); ctx.arc(c, c, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.18)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(c, c, r - 0.5, 0, Math.PI * 2); ctx.stroke();

      if (!parado) raf = requestAnimationFrame(desenhar);
    };
    raf = requestAnimationFrame(desenhar);
    return () => { cancelAnimationFrame(raf); audioCtx?.close().catch(() => {}); };
  }, [stream, tamanho]);

  return <canvas ref={tela} className="orbe-voz" style={{ width: tamanho, height: tamanho }} aria-hidden="true" />;
}
