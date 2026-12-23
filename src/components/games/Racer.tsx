import { useCallback, useEffect, useRef, useState } from "react";
import { GameFrame, PadButton, useBest, useDirectionKeys, type Phase } from "./shared";

const W = 360;
const H = 540;
const LANES = 3;
const LANE_W = W / LANES;
const CAR_W = 56;
const CAR_H = 90;
const PLAYER_Y = H - CAR_H - 24;

interface World {
  lane: number;
  x: number;
  cars: { lane: number; y: number; color: string }[];
  speed: number;
  spawn: number;
  dash: number;
  distance: number;
}
const fresh = (): World => ({ lane: 1, x: LANE_W * 1.5, cars: [], speed: 240, spawn: 0, dash: 0, distance: 0 });
const COLORS = ["#ff4d8d", "#ffb020", "#22d3ee", "#34d399"];

function car(ctx: CanvasRenderingContext2D, cx: number, y: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(cx - CAR_W / 2, y, CAR_W, CAR_H, 12);
  ctx.fill();
  ctx.fillStyle = "#0b0b1a";
  ctx.fillRect(cx - CAR_W / 2 + 8, y + 18, CAR_W - 16, 18);
  ctx.fillRect(cx - CAR_W / 2 + 8, y + CAR_H - 30, CAR_W - 16, 12);
}

export default function Racer() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<World>(fresh());
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  const [best, reportBest] = useBest("racer");

  const steer = useCallback((dir: "up" | "down" | "left" | "right") => {
    const w = world.current;
    if (dir === "left") w.lane = Math.max(0, w.lane - 1);
    if (dir === "right") w.lane = Math.min(LANES - 1, w.lane + 1);
  }, []);
  useDirectionKeys(phase === "playing", steer);

  const draw = useCallback(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const w = world.current;
    ctx.fillStyle = "#10102a";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#6d5cff";
    ctx.lineWidth = 4;
    ctx.setLineDash([28, 28]);
    ctx.lineDashOffset = -w.dash;
    for (let i = 1; i < LANES; i++) {
      ctx.beginPath();
      ctx.moveTo(i * LANE_W, 0);
      ctx.lineTo(i * LANE_W, H);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    for (const c of w.cars) car(ctx, c.lane * LANE_W + LANE_W / 2, c.y, c.color);
    car(ctx, w.x, PLAYER_Y, "#4f7cff");
  }, []);

  useEffect(() => {
    draw();
    if (phase !== "playing") return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = world.current;
      w.speed += dt * 9;
      w.distance += w.speed * dt;
      w.dash = (w.dash + w.speed * dt) % 56;
      w.x += (w.lane * LANE_W + LANE_W / 2 - w.x) * Math.min(1, dt * 14);
      w.spawn -= dt;
      if (w.spawn <= 0) {
        w.cars.push({
          lane: Math.floor(Math.random() * LANES),
          y: -CAR_H,
          color: COLORS[Math.floor(Math.random() * COLORS.length)] ?? "#ff4d8d",
        });
        w.spawn = Math.max(0.45, 230 / w.speed);
      }
      for (const c of w.cars) c.y += w.speed * 0.75 * dt;
      w.cars = w.cars.filter((c) => c.y < H + CAR_H);
      const crashed = w.cars.some(
        (c) =>
          Math.abs(c.lane * LANE_W + LANE_W / 2 - w.x) < CAR_W - 6 && c.y + CAR_H > PLAYER_Y + 6 && c.y < PLAYER_Y + CAR_H - 6,
      );
      setScore(Math.floor(w.distance / 20));
      draw();
      if (crashed) {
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

  return (
    <GameFrame
      score={score}
      best={best}
      phase={phase}
      onStart={start}
      help="Change lanes with the left and right arrow keys, A and D, or the buttons below. Don't hit the traffic."
      controls={
        <div className="flex justify-center gap-6">
          <PadButton label="Move left" onPress={() => steer("left")}>◀</PadButton>
          <PadButton label="Move right" onPress={() => steer("right")}>▶</PadButton>
        </div>
      }
    >
      <canvas ref={canvas} width={W} height={H} className="block w-full" style={{ aspectRatio: `${W} / ${H}` }} />
    </GameFrame>
  );
}
