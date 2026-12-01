"use client";
import { useEffect, useRef } from "react";

/**
 * Esfera de vidro 3D (WebGL) com uma faixa de linhas de luz por dentro.
 * As ondas se movem devagar e sem parar; a voz só aumenta ou diminui a altura delas.
 * Com `stream`, usa o volume real do microfone; sem ele, simula uma pessoa falando (página de vendas).
 */

const VERT = `attribute vec2 p; varying vec2 uv; void main(){ uv = p; gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
varying vec2 uv;
uniform float t;
uniform float nivel;
uniform float px;

const float R = 0.74;
const int N = 34;

void main(){
  vec2 p = uv;
  float d = length(p);
  vec3 cor = vec3(0.0);
  float a = 0.0;

  // Brilho em volta da esfera
  float halo = exp(-max(d - R, 0.0) * 6.0) * (0.06 + 0.16 * nivel) * smoothstep(1.0, R, d);
  cor += vec3(0.30, 0.78, 0.52) * halo;
  a += halo;

  if (d < R) {
    float k = d / R;
    float z = sqrt(1.0 - k * k);
    vec3 n = normalize(vec3(p / R, z));
    float borda = smoothstep(R, R - px * 1.5, d);

    // Corpo de vidro: escuro e translúcido no centro, mais claro nas bordas
    float fresnel = pow(1.0 - z, 2.2);
    vec3 vidro = mix(vec3(0.05, 0.13, 0.09), vec3(0.62, 0.82, 0.72), 0.18 + 0.55 * fresnel);
    vidro *= 0.85 + 0.25 * (0.5 + 0.5 * p.y / R);
    float av = 0.38 + 0.42 * fresnel;

    // Refração: a faixa é vista através do vidro, comprimida nas bordas
    vec2 q = p * (0.62 + 0.38 * z) / R;
    q.y += 0.04 * n.x * n.y;

    // Faixa em forma de lente: afina até sumir nas laterais
    float ex = clamp(p.x / R, -1.0, 1.0);
    float env = pow(max(1.0 - ex * ex, 0.0), 1.6);
    float A = (0.05 + 0.22 * nivel) * env;
    float yc = 0.05 + A * sin(q.x * 2.3 + t * 0.55 + 0.55) + A * 0.42 * sin(q.x * 4.2 - t * 0.38 + 1.0);
    float luz = 0.0;
    for (int i = 0; i < N; i++) {
      float f = float(i) / float(N - 1);
      float y = 0.05
        + A * sin(q.x * 2.3 + t * 0.55 + f * 1.1)
        + A * 0.42 * sin(q.x * 4.2 - t * 0.38 + f * 2.0)
        + (f - 0.5) * (0.12 + 0.10 * nivel) * env;
      float w = 0.0032 + 0.0018 * (1.0 - z);
      luz += exp(-abs(q.y - y) / w) * (0.3 + 0.7 * (1.0 - abs(f - 0.5) * 2.0));
    }
    luz = min(luz * env * 0.34, 1.4);
    vec3 cLuz = mix(vec3(0.44, 0.86, 0.58), vec3(0.36, 0.84, 0.86), smoothstep(-0.6, 0.7, q.x));

    // Dobra de sombra logo acima da faixa: dá profundidade, como uma fenda no vidro
    float acima = q.y - yc;
    float dobra = (acima > 0.0 ? exp(-acima / 0.16) : exp(acima / 0.05)) * (0.15 + 0.85 * env);
    vidro *= 1.0 - 0.45 * dobra * step(0.0, acima);
    float labio = exp(-abs(acima - 0.11 * env - 0.02) / 0.03) * env * 0.10;

    // Reflexo de luz no alto e brilho na borda
    vec3 L = normalize(vec3(-0.45, 0.65, 0.62));
    float spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 18.0) * 0.6;
    float topo = smoothstep(0.55, 0.0, length((p - vec2(-0.16, 0.42) * R) / vec2(1.25, 0.75) / R)) * 0.22;
    float aro = smoothstep(R - px * 3.0, R - px * 0.5, d) * 0.35;

    vec3 c = vidro * av + cLuz * luz + vec3(1.0) * (spec * 0.5 + topo + aro + labio);
    float ac = clamp(av + luz * 0.85 + spec * 0.5 + topo + aro + labio, 0.0, 1.0);
    cor = mix(cor, c, borda);
    a = mix(a, ac, borda);
  }
  gl_FragColor = vec4(cor, a);
}`;

export default function OrbeVoz({ stream = null, tamanho = 260, velocidade = 1 }: { stream?: MediaStream | null; tamanho?: number; velocidade?: number }) {
  const tela = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = tela.current;
    if (!cv) return;
    const gl = cv.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: true });
    if (!gl) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(tamanho * dpr); cv.height = Math.round(tamanho * dpr);
    gl.viewport(0, 0, cv.width, cv.height);

    const sh = (tipo: number, src: string) => { const s = gl.createShader(tipo)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uT = gl.getUniformLocation(prog, "t"), uN = gl.getUniformLocation(prog, "nivel"), uPx = gl.getUniformLocation(prog, "px");
    gl.uniform1f(uPx, 2 / cv.width);
    gl.clearColor(0, 0, 0, 0);

    // Volume real do microfone
    let analisador: AnalyserNode | null = null, audioCtx: AudioContext | null = null, dados: Uint8Array<ArrayBuffer> | null = null;
    if (stream) {
      try {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtx = new AC();
        analisador = audioCtx.createAnalyser();
        analisador.fftSize = 1024;
        analisador.smoothingTimeConstant = 0.85;
        audioCtx.createMediaStreamSource(stream).connect(analisador);
        dados = new Uint8Array(new ArrayBuffer(analisador.fftSize));
      } catch { analisador = null; }
    }
    const volume = (s: number) => {
      if (analisador && dados) {
        analisador.getByteTimeDomainData(dados);
        let soma = 0;
        for (let i = 0; i < dados.length; i++) { const v = (dados[i] - 128) / 128; soma += v * v; }
        return Math.min(1, Math.sqrt(soma / dados.length) * 6);
      }
      if (stream) return 0.04;
      // Simulação suave: frases que sobem e descem, com pausas curtas, sem trancos
      const frase = 0.5 + 0.5 * Math.sin(s * 0.9) * Math.sin(s * 0.37 + 1.2);
      const fala = 0.55 + 0.25 * Math.sin(s * 2.1) + 0.2 * Math.sin(s * 3.3 + 0.7);
      return Math.max(0, Math.min(1, frase * fala * 1.3));
    };

    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visivel = true, raf = 0, nivel = 0.2;
    const inicio = performance.now();
    const quadro = (ms: number) => {
      raf = 0;
      const s = (ms - inicio) / 1000;
      const alvo = volume(s * velocidade);
      nivel += (alvo - nivel) * (alvo > nivel ? 0.06 : 0.025);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uT, s * velocidade);
      gl.uniform1f(uN, nivel);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (visivel && !parado) raf = requestAnimationFrame(quadro);
    };
    const io = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel && !raf && !parado) raf = requestAnimationFrame(quadro); });
    io.observe(cv);
    raf = requestAnimationFrame(quadro);
    return () => { if (raf) cancelAnimationFrame(raf); io.disconnect(); audioCtx?.close().catch(() => {}); };
  }, [stream, tamanho, velocidade]);

  return <canvas ref={tela} className="orbe-voz" style={{ width: tamanho, height: tamanho }} aria-hidden="true" />;
}
