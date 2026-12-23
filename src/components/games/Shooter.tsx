import { useCallback, useEffect, useRef, useState } from "react";
import { GameFrame, useBest, type Phase } from "./shared";

const W = 360;
const H = 540;

interface World {
  x: number;
  keys: { left: boolean; right: boolean };
  shots: { x: number; y: number }[];
  rocks: { x: number; y: number; r: number; v: number }[];
  stars: { x: number; y: number; v: number }[];
  fire: number;
  spawn: number;
  time: number;
  score: number;
}
const fresh = (): World => ({
  x: W / 2,
  keys: { left: false, right: false },
  shots: [],
  rocks: [],
  stars: Array.from({ length: 40 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: 20 + Math.random() * 60 })),
  fire: 0,
  spawn: 0.6,
  time: 0,
  score: 0,
});

export default function Shooter() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<World | null>(null);
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  const [best, reportBest] = useBest("shooter");

  const draw = useCallback(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#07071a";
    ctx.fillRect(0, 0, W, H);
    const w = world.current;
    if (!w) return;
    ctx.fillStyle = "#8b8fd6";
    for (const s of w.stars) ctx.fillRect(s.x, s.y, 2, 2);
    ctx.fillStyle = "#22d3ee";
    for (const s of w.shots) ctx.fillRect(s.x - 2, s.y - 10, 4, 12);
    for (const r of w.rocks) {
      ctx.fillStyle = "#a78bfa";
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#6d5cff";
      ctx.beginPath();
      ctx.arc(r.x - r.r / 3, r.y - r.r / 4, r.r / 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#4f7cff";
    ctx.beginPath();
    ctx.moveTo(w.x, H - 70);
    ctx.lineTo(w.x - 20, H - 26);
    ctx.lineTo(w.x + 20, H - 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ff4d8d";
    ctx.fillRect(w.x - 6, H - 26, 12, 8);
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    const key = (down: boolean) => (e: KeyboardEvent) => {
      const w = world.current;
      if (!w) return;
      if (e.key === "ArrowLeft" || e.key === "a") w.keys.left = down;
      else if (e.key === "ArrowRight" || e.key === "d") w.keys.right = down;
      else return;
      e.preventDefault();
    };
    const down = key(true);
    const up = key(false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [phase]);

  useEffect(() => {
    draw();
    if (phase !== "playing") return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const w = world.current;
      if (!w) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      w.time += dt;
      if (w.keys.left) w.x -= 320 * dt;
      if (w.keys.right) w.x += 320 * dt;
      w.x = Math.max(22, Math.min(W - 22, w.x));
      for (const s of w.stars) {
        s.y += s.v * dt;
        if (s.y > H) s.y = 0;
      }
      w.fire -= dt;
      if (w.fire <= 0) {
        w.shots.push({ x: w.x, y: H - 72 });
        w.fire = 0.22;
      }
      w.spawn -= dt;
      if (w.spawn <= 0) {
        const r = 14 + Math.random() * 18;
        w.rocks.push({ x: r + Math.random() * (W - 2 * r), y: -r, r, v: 90 + Math.random() * 80 + w.time * 4 });
        w.spawn = Math.max(0.28, 0.9 - w.time * 0.012);
      }
      for (const s of w.shots) s.y -= 520 * dt;
      for (const r of w.rocks) r.y += r.v * dt;
      for (const r of w.rocks) {
        const hit = w.shots.findIndex((s) => Math.hypot(s.x - r.x, s.y - r.y) < r.r + 4);
        if (hit >= 0) {
          w.shots.splice(hit, 1);
          r.r = 0;
          w.score += 10;
        }
      }
      w.rocks = w.rocks.filter((r) => r.r > 0);
      w.shots = w.shots.filter((s) => s.y > -20);
      const dead = w.rocks.some((r) => r.y - r.r > H || Math.hypot(r.x - w.x, r.y - (H - 46)) < r.r + 16);
      setScore(w.score);
      draw();
      if (dead) {
        setPhase("over");
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase, draw]);

  useEffect(() => {
    if (phase === "over") reportBest(score);
  }, [phase, score, reportBest]);

  const start = () => {
    world.current = fresh();
    setScore(0);
    setPhase("playing");
  };

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const w = world.current;
    if (!w || phase !== "playing") return;
    const rect = e.currentTarget.getBoundingClientRect();
    w.x = ((e.clientX - rect.left) / rect.width) * W;
  };

  return (
    <GameFrame
      score={score}
      best={best}
      phase={phase}
      onStart={start}
      help="Move with your finger or mouse, or the left and right arrow keys. Your ship fires by itself. Don't let an asteroid hit you or slip past."
    >
      <canvas
        ref={canvas}
        width={W}
        height={H}
        onPointerMove={point}
        onPointerDown={point}
        className="block w-full touch-none"
        style={{ aspectRatio: `${W} / ${H}` }}
      />
    </GameFrame>
  );
}
