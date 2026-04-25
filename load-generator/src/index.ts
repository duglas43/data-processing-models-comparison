import { Worker } from "worker_threads";
import * as dotenv from "dotenv";
import * as path from "path";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: "../.env" });

const API_URL = `http://${process.env.API_HOST}:${process.env.API_PORT}/events`;
const LOAD_MODE = process.env.LOAD_MODE || "low";

const WORKERS = 9;

type LoadLevel = {
  name: string;
  rps: number;
  durationSec: number;
};

const SCENARIOS: LoadLevel[] = [
  { name: "low", rps: 1_000, durationSec: 300 },
  { name: "medium", rps: 1_500, durationSec: 300 },
  { name: "high", rps: 2_000, durationSec: 300 },
];

function createWorkers(rps: number) {
  const perWorker = Math.floor(rps / WORKERS);

  return Array.from({ length: WORKERS }, (_, i) => {
    return new Worker(path.resolve(__dirname, "worker.js"), {
      workerData: { API_URL, rps: perWorker },
    });
  });
}

async function runScenario(s: LoadLevel) {
  console.log(`\n--- START ${s.name.toUpperCase()} ---`);
  console.log(`RPS: ${s.rps}, duration: ${s.durationSec}s\n`);

  const workers = createWorkers(s.rps);

  const start = Date.now();
  let tick = 0;

  while ((Date.now() - start) / 1000 < s.durationSec) {
    const tickStart = Date.now();

    await Promise.all(
      workers.map(
        (w) =>
          new Promise((res) => {
            w.once("message", res);
            w.postMessage("tick");
          }),
      ),
    );

    const elapsed = Date.now() - tickStart;

    if (elapsed < 1000) {
      await new Promise((res) => setTimeout(res, 1000 - elapsed));
    }

    tick++;

    if (tick % 5 === 0) {
      console.log(`tick=${tick}, sent=${tick * s.rps}`);
    }
  }

  workers.forEach((w) => w.terminate());

  console.log(`--- END ${s.name.toUpperCase()} ---\n`);
}

async function main() {
  const scenario = SCENARIOS.find((s) => s.name === LOAD_MODE)!;
  await runScenario(scenario);
}

main();
