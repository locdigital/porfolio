import { ENGINE, movePattern } from "./game";

type Search = {
  position: string;
  gameId: number;
  answer: (move: string) => boolean;
};
export type EngineState = { status: "loading" | "ready" | "error"; lite: boolean };

export function configuration(options: string[], hash: number) {
  function spin(name: string, low: number, high: number) {
    const line = options.find(line => line.startsWith("option name " + name + " type spin "));
    const bounds = line?.match(/ min (\d+) max (\d+)/);
    return bounds && Number(bounds[1]) <= low && Number(bounds[2]) >= high;
  }
  if (!spin("Hash", hash, hash) || !spin("Skill Level", 20, 20) || !spin("MultiPV", 1, 1) ||
      !options.some(line => line.startsWith("option name UCI_LimitStrength type check "))) {
    throw new Error("Unsupported Stockfish UCI options");
  }
  return [
    "setoption name Hash value " + hash,
    "setoption name UCI_LimitStrength value false",
    "setoption name MultiPV value 1",
    "setoption name Skill Level value 20",
  ];
}

// UCI has no request IDs. Only one search can own the worker, and a stopped
// search must emit its final bestmove (or lose its worker) before the next go.
export class Stockfish {
  private worker?: Worker;
  private phase: "boot" | "initializing" | "idle" | "sync" | "search" | "stop" = "boot";
  private timer?: ReturnType<typeof setTimeout>;
  private pending?: Search;
  private active?: Search;
  private gameId?: number;
  private lite = false;
  private hash = 64;

  constructor(private report: (state: EngineState) => void) {}

  start() {
    const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    this.lite = !!device.connection?.saveData || (device.deviceMemory ?? 8) <= 2 ||
      (device.hardwareConcurrency || 8) <= 2;
    this.hash = (device.deviceMemory ?? 8) >= 8 && device.hardwareConcurrency >= 6 ? 128 : 64;
    this.boot();
  }

  private send(line: string) {
    this.worker?.postMessage(line);
  }

  private timeout(ms: number, action = () => this.fail()) {
    clearTimeout(this.timer);
    this.timer = setTimeout(action, ms);
  }

  private boot() {
    this.closeWorker();
    this.phase = "boot";
    this.report({ status: "loading", lite: this.lite });
    const options: string[] = [];
    try {
      const variant = this.lite ? "lite-single" : "single";
      const worker = new Worker("/vendor/stockfish/19.0.2/stockfish-19-" + variant + ".js");
      this.worker = worker;
      worker.onerror = event => {
        event.preventDefault();
        if (worker === this.worker) this.fail();
      };
      worker.onmessageerror = () => this.fail();
      worker.onmessage = ({ data }) => {
        if (this.worker !== worker) return;
        if (data?.type === "engine-error") return this.fail();
        if (typeof data !== "string") return;
        for (const line of data.trim().split(/\r?\n/)) {
          if (worker !== this.worker) break;
          if (line.startsWith("option name ")) options.push(line);
          if (line === "uciok" && this.phase === "boot") {
            try {
              for (const command of configuration(options, this.lite ? 64 : this.hash)) this.send(command);
            } catch {
              this.fail();
              return;
            }
            this.phase = "initializing";
            this.send("isready");
          } else if (line === "readyok") {
            this.ready();
          } else if (line.startsWith("bestmove ")) {
            this.complete(line.split(/\s+/)[1]);
          }
        }
      };
      this.timeout(this.lite ? 30000 : 90000);
      this.send("uci");
    } catch {
      this.fail();
    }
  }

  private ready() {
    if (this.phase === "initializing") {
      clearTimeout(this.timer);
      this.phase = "idle";
      this.report({ status: "ready", lite: this.lite });
      this.pump();
    } else if (this.phase === "sync") {
      clearTimeout(this.timer);
      if (this.active !== this.pending || !this.active) {
        this.phase = "idle";
        this.pump();
        return;
      }
      this.phase = "search";
      this.send(this.active.position);
      this.send("go movetime " + ENGINE.time);
      this.timeout(ENGINE.time + 15000);
    }
  }

  private complete(move: string) {
    if (this.phase !== "search" && this.phase !== "stop") return;
    clearTimeout(this.timer);
    const job = this.active;
    this.active = undefined;
    this.phase = "idle";
    if (job && job === this.pending) {
      this.pending = undefined;
      if (!movePattern.test(move) || !job.answer(move)) {
        this.pending = job;
        this.fail();
        return;
      }
    }
    this.pump();
  }

  private pump() {
    if (this.phase !== "idle" || !this.pending) return;
    this.phase = "sync";
    this.active = this.pending;
    if (this.gameId !== this.active.gameId) {
      this.gameId = this.active.gameId;
      this.send("ucinewgame");
    }
    this.send("isready");
    this.timeout(10000);
  }

  search(job: Search) {
    this.pending = job;
    this.pump();
    return () => {
      if (this.pending !== job) return;
      this.pending = undefined;
      if (this.phase === "search" && this.active === job) {
        this.phase = "stop";
        this.send("stop");
        // A synchronous WASM loop may not read stop until its entire budget elapses.
        this.timeout(300, () => this.boot());
      }
    };
  }

  private fail() {
    this.closeWorker();
    if (!this.lite) {
      this.lite = true;
      this.boot();
    } else {
      this.phase = "boot";
      this.report({ status: "error", lite: true });
    }
  }

  private closeWorker() {
    clearTimeout(this.timer);
    if (this.worker) {
      this.worker.onmessage = this.worker.onmessageerror = this.worker.onerror = null;
      this.worker.terminate();
    }
    this.worker = this.active = this.gameId = undefined;
  }

  dispose() {
    this.pending = undefined;
    this.closeWorker();
  }
}
