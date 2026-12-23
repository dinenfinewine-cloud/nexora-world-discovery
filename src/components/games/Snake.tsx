import { useCallback, useEffect, useRef, useState } from "react";
import { GameFrame, PadButton, useBest, useDirectionKeys, type Phase } from "./shared";

const CELLS = 20;
const SIZE = 400;
const STEP = SIZE / CELLS;
type Dir = "up" | "down" | "left" | "right";
const DELTA: Record<Dir, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPPOSITE: Record<Dir, Dir> = { up: "down", down: "up", left: "right", right: "left" };

export default function Snake() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  const [best, reportBest] = useBest("snake");
  const state = useRef({ body: [[10, 10]] as number[][], dir: "right" as Dir, next: "right" as Dir, food: [15, 10] });

  const draw = useCallback(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const s = state.current;
    ctx.fillStyle = "#0b0b1a";
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.fillStyle = "#ff4d8d";
    ctx.beginPath();
    ctx.arc((s.food[0] ?? 0) * STEP + STEP / 2, (s.food[1] ?? 0) * STEP + STEP / 2, STEP / 2.6, 0, Math.PI * 2);
    ctx.fill();
    s.body.forEach((seg, i) => {
      ctx.fillStyle = i === 0 ? "#a78bfa" : "#4f7cff";
      ctx.fillRect((seg[0] ?? 0) * STEP + 1, (seg[1] ?? 0) * STEP + 1, STEP - 2, STEP - 2);
    });
  }, []);

  const turn = useCallback((dir: Dir) => {
    if (OPPOSITE[dir] !== state.current.dir) state.current.next = dir;
  }, []);
  useDirectionKeys(phase === "playing", turn);

  useEffect(() => {
    draw();
    if (phase !== "playing") return;
    const timer = setInterval(() => {
      const s = state.current;
      s.dir = s.next;
      const [dx, dy] = DELTA[s.dir];
      const head = s.body[0] ?? [0, 0];
      const nx = (head[0] ?? 0) + dx;
      const ny = (head[1] ?? 0) + dy;
      const hit = nx < 0 || ny < 0 || nx >= CELLS || ny >= CELLS || s.body.some((b) => b[0] === nx && b[1] === ny);
      if (hit) {
        setPhase("over");
        return;
      }
      s.body.unshift([nx, ny]);
      if (nx === s.food[0] && ny === s.food[1]) {
        setScore((v) => v + 1);
        do {
          s.food = [Math.floor(Math.random() * CELLS), Math.floor(Math.random() * CELLS)];
        } while (s.body.some((b) => b[0] === s.food[0] && b[1] === s.food[1]));
      } else {
        s.body.pop();
      }
      draw();
    }, 120);
    return () => clearInterval(timer);
  }, [phase, draw]);

  useEffect(() => {
    if (phase === "over") reportBest(score);
  }, [phase, score, reportBest]);

  const start = () => {
    state.current = { body: [[10, 10]], dir: "right", next: "right", food: [15, 10] };
    setScore(0);
    setPhase("playing");
  };

  return (
    <GameFrame
      score={score}
      best={best}
      phase={phase}
      onStart={start}
      help="Steer with the arrow keys, WASD or the buttons below. Eat the dots and avoid the walls and your tail."
      controls={
        <div className="mx-auto grid w-max grid-cols-3 gap-2">
          <span />
          <PadButton label="Up" onPress={() => turn("up")}>▲</PadButton>
          <span />
          <PadButton label="Left" onPress={() => turn("left")}>◀</PadButton>
          <PadButton label="Down" onPress={() => turn("down")}>▼</PadButton>
          <PadButton label="Right" onPress={() => turn("right")}>▶</PadButton>
        </div>
      }
    >
      <canvas ref={canvas} width={SIZE} height={SIZE} className="block aspect-square w-full" />
    </GameFrame>
  );
}
