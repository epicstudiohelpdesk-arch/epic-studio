"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

interface WindState {
  current: number;
  force: number;
  target: number;
  min: number;
  max: number;
  easing: number;
}

interface ForegroundFlake {
  x: number;
  y: number;
  z: number;
  radius: number;
  opacity: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  rot: number;
  rotSpeed: number;
}

const VERTEX_SHADER = `
  precision mediump float;

  attribute vec3 position;
  attribute float aOpacity;
  attribute float aScale;
  attribute vec3 aRotation;
  attribute vec3 aSpeed;

  uniform float uTime;
  uniform float uSize;
  uniform float uGravity;
  uniform vec3 uWorldSize;
  uniform mat4 uProjection;
  uniform mat4 uView;
  uniform float uWind;

  varying float vRotation;
  varying float vOpacity;

  void main() {
    vec4 modelPosition = vec4(position, 1.0);
    vOpacity = aOpacity;
    vRotation = aRotation.x + uTime * aRotation.y;

    modelPosition.x = mod(modelPosition.x + uTime * 0.35 + uWind * aSpeed.x, uWorldSize.x * 2.0) - uWorldSize.x;
    modelPosition.y = mod(modelPosition.y - uTime * aSpeed.y * uGravity, uWorldSize.y * 2.0) - uWorldSize.y;
    modelPosition.x += sin(uTime * aSpeed.z) * aRotation.z * 0.28;
    modelPosition.z += cos(uTime * aSpeed.z) * aRotation.z * 0.28;

    vec4 viewPosition = uView * modelPosition;
    gl_Position = uProjection * viewPosition;
    gl_PointSize = uSize * aScale * (1.0 / max(0.3, -viewPosition.z));
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;

  varying float vOpacity;
  varying float vRotation;
  uniform sampler2D uTexture;

  void main() {
    vec2 centered = gl_PointCoord - 0.5;
    float c = cos(vRotation);
    float s = sin(vRotation);
    vec2 rotated = vec2(
      c * centered.x + s * centered.y + 0.5,
      c * centered.y - s * centered.x + 0.5
    );
    vec4 snowflake = texture2D(uTexture, rotated);
    gl_FragColor = vec4(snowflake.rgb, snowflake.a * vOpacity);
  }
`;

function createSnowflakeSprite(): HTMLCanvasElement {
  const size = 64;
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const ctx = sprite.getContext("2d");
  if (!ctx) return sprite;

  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, size * 0.46);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.35, "rgba(235, 244, 255, 0.85)");
  grad.addColorStop(0.7, "rgba(210, 230, 255, 0.25)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0)");

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.46, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -size * 0.34);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -size * 0.19);
    ctx.lineTo(-4.5, -size * 0.27);
    ctx.moveTo(0, -size * 0.19);
    ctx.lineTo(4.5, -size * 0.27);
    ctx.stroke();
  }
  ctx.restore();

  return sprite;
}

function createPerspectiveMatrix(fovDeg: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1.0 / Math.tan((fovDeg * Math.PI) / 360);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function createViewMatrix(camX: number, camY: number, camZ: number): Float32Array {
  return new Float32Array([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    -camX, -camY, -camZ, 1,
  ]);
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function SnowEffect() {
  const pathname = usePathname();
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const fgCanvasRef = useRef<HTMLCanvasElement>(null);

  const isAdmin = pathname?.startsWith("/admin");

  useEffect(() => {
    if (isAdmin) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const bgCanvas = bgCanvasRef.current;
    const fgCanvas = fgCanvasRef.current;
    if (!bgCanvas || !fgCanvas) return;

    const gl = bgCanvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      powerPreference: "low-power",
    });
    const fgCtx = fgCanvas.getContext("2d");
    if (!gl || !fgCtx) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Dense background snow layer (behind contents)
    const bgCount = Math.min(Math.max(Math.floor(window.innerWidth * 1.25), 850), 2200);
    const positions = new Float32Array(bgCount * 3);
    const scales = new Float32Array(bgCount);
    const speeds = new Float32Array(bgCount * 3);
    const rotations = new Float32Array(bgCount * 3);
    const opacities = new Float32Array(bgCount);

    for (let i = 0; i < bgCount; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 12;
      positions[i3 + 1] = (Math.random() - 0.5) * 12;
      positions[i3 + 2] = (Math.random() - 0.5) * 10 - 2.5;

      opacities[i] = 0.24 + Math.random() * 0.44;
      scales[i] = 1.0 + Math.random() * 2.6;

      speeds[i3] = 1.0 + Math.random();
      speeds[i3 + 1] = 0.05 + Math.random() * 0.015;
      speeds[i3 + 2] = 0.05 + Math.random() * 0.15;

      rotations[i3] = Math.random() * Math.PI * 2;
      rotations[i3 + 1] = (Math.random() - 0.5) * 3.0;
      rotations[i3 + 2] = 0.4 + Math.random() * 2.0;
    }

    const bindAttr = (name: string, data: Float32Array, size: number) => {
      const loc = gl.getAttribLocation(program, name);
      if (loc < 0) return null;
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      return buf;
    };

    const buffers = [
      bindAttr("position", positions, 3),
      bindAttr("aScale", scales, 1),
      bindAttr("aSpeed", speeds, 3),
      bindAttr("aRotation", rotations, 3),
      bindAttr("aOpacity", opacities, 1),
    ];

    const texture = gl.createTexture();
    const sprite = createSnowflakeSprite();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sprite);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const uTimeLoc = gl.getUniformLocation(program, "uTime");
    const uSizeLoc = gl.getUniformLocation(program, "uSize");
    const uGravityLoc = gl.getUniformLocation(program, "uGravity");
    const uWorldSizeLoc = gl.getUniformLocation(program, "uWorldSize");
    const uProjectionLoc = gl.getUniformLocation(program, "uProjection");
    const uViewLoc = gl.getUniformLocation(program, "uView");
    const uWindLoc = gl.getUniformLocation(program, "uWind");
    const uTextureLoc = gl.getUniformLocation(program, "uTexture");

    const viewMatrix = createViewMatrix(-0.25, 0, 3.2);
    gl.uniformMatrix4fv(uViewLoc, false, viewMatrix);
    gl.uniform1f(uSizeLoc, 27 * dpr);
    gl.uniform1f(uGravityLoc, 22.0);
    gl.uniform3f(uWorldSizeLoc, 6.0, 6.0, 6.0);
    gl.uniform1i(uTextureLoc, 0);

    // Sparse foreground snow layer (only a few flakes gently overlaying contents)
    const fgCount = Math.min(Math.max(Math.floor(window.innerWidth * 0.045), 32), 68);
    const fgFlakes: ForegroundFlake[] = Array.from({ length: fgCount }, () => {
      const z = 0.65 + Math.random() * 0.8;
      return {
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        z,
        radius: (6 + Math.random() * 8) * z,
        opacity: 0.22 + Math.random() * 0.28,
        vy: 38 + Math.random() * 34 * z,
        swayAmp: 12 + Math.random() * 20,
        swayFreq: 0.6 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 1.4,
      };
    });

    let viewW = window.innerWidth;
    let viewH = window.innerHeight;

    const handleResize = () => {
      viewW = window.innerWidth;
      viewH = window.innerHeight;

      bgCanvas.width = Math.floor(viewW * dpr);
      bgCanvas.height = Math.floor(viewH * dpr);
      bgCanvas.style.width = `${viewW}px`;
      bgCanvas.style.height = `${viewH}px`;
      gl.viewport(0, 0, bgCanvas.width, bgCanvas.height);
      const proj = createPerspectiveMatrix(50, viewW / Math.max(1, viewH), 0.5, 100);
      gl.uniformMatrix4fv(uProjectionLoc, false, proj);

      fgCanvas.width = Math.floor(viewW * dpr);
      fgCanvas.height = Math.floor(viewH * dpr);
      fgCanvas.style.width = `${viewW}px`;
      fgCanvas.style.height = `${viewH}px`;
      fgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    const wind: WindState = {
      current: 0,
      force: 0.1,
      target: 0.1,
      min: 0.1,
      max: 0.2,
      easing: 0.005,
    };

    let rafId = 0;
    const startTime = performance.now();
    let prevElapsed = 0;

    const tick = (now: number) => {
      if (!document.hidden) {
        const elapsed = (now - startTime) * 0.001;
        const delta = Math.min(elapsed - prevElapsed, 0.05);
        prevElapsed = elapsed;

        wind.force += (wind.target - wind.force) * wind.easing;
        wind.current += wind.force * (delta * 0.22);

        if (Math.random() > 0.995) {
          wind.target =
            (wind.min + Math.random() * (wind.max - wind.min)) *
            (Math.random() > 0.5 ? -1 : 1) *
            18;
        }

        // 1. Render dense background snow behind contents
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(uTimeLoc, elapsed);
        gl.uniform1f(uWindLoc, wind.current);
        gl.drawArrays(gl.POINTS, 0, bgCount);

        // 2. Render sparse foreground flakes gently overlaying contents
        fgCtx.clearRect(0, 0, viewW, viewH);
        const windPxPerSec = wind.force * 42;
        for (let i = 0; i < fgFlakes.length; i++) {
          const f = fgFlakes[i];
          f.y += f.vy * delta;
          f.x += (windPxPerSec * f.z + Math.sin(elapsed * f.swayFreq + f.phase) * f.swayAmp) * delta;
          f.rot += f.rotSpeed * delta;

          if (f.y > viewH + f.radius) {
            f.y = -f.radius;
            f.x = Math.random() * viewW;
          }
          if (f.x > viewW + f.radius) {
            f.x = -f.radius;
          } else if (f.x < -f.radius) {
            f.x = viewW + f.radius;
          }

          fgCtx.save();
          fgCtx.globalAlpha = f.opacity;
          fgCtx.translate(f.x, f.y);
          fgCtx.rotate(f.rot);
          fgCtx.drawImage(sprite, -f.radius, -f.radius, f.radius * 2, f.radius * 2);
          fgCtx.restore();
        }
      } else {
        prevElapsed = (now - startTime) * 0.001;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      buffers.forEach((b) => {
        if (b) gl.deleteBuffer(b);
      });
      if (texture) gl.deleteTexture(texture);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
    };
  }, [isAdmin]);

  if (isAdmin) return null;

  return (
    <>
      {/* Background Snow Layer — behind foreground contents */}
      <canvas
        ref={bgCanvasRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          width: "100vw",
          height: "100vh",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Sparse Foreground Flakes — only a few softly overlaying contents */}
      <canvas
        ref={fgCanvasRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          width: "100vw",
          height: "100vh",
          pointerEvents: "none",
          zIndex: 3500,
        }}
      />
    </>
  );
}
