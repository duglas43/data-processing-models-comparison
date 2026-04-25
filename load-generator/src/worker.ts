import { parentPort, workerData } from "worker_threads";
import http from "http";

import { performance } from "perf_hooks";
const elu = performance.eventLoopUtilization();

setInterval(() => {
  const current = performance.eventLoopUtilization(elu);
  console.log(current.utilization.toFixed(2));
}, 1000);

function post(data: any) {
  return new Promise((resolve) => {
    const req = http.request(
      API_URL,
      {
        method: "POST",
        agent,
        headers: {
          "Content-Type": "application/json",
        },
      },
      () => resolve(null),
    );

    req.on("error", () => resolve(null));
    req.write(JSON.stringify(data));
    req.end();
  });
}

const agent = new http.Agent({
  keepAlive: true,
  maxSockets: 100000,
});

const { API_URL, rps } = workerData;

function randomEventType() {
  const r = Math.random();
  if (r < 0.7) return "view";
  if (r < 0.9) return "add_to_cart";
  return "purchase";
}

function generateEvent() {
  const eventType = randomEventType();

  return {
    userId: `user-${(Math.random() * 1_000_000) | 0}`,
    productId: `product-${(Math.random() * 100_000) | 0}`,
    eventType,
    price:
      eventType === "purchase" ? ((Math.random() * 500) | 0) + 1 : undefined,
    meta: "x".repeat(200),
  };
}

async function sendBatch() {
  const promises = new Array(rps);

  for (let i = 0; i < rps; i++) {
    promises[i] = post(generateEvent()).catch(() => {});
  }

  await Promise.all(promises);
}
parentPort!.on("message", async (msg) => {
  if (msg === "tick") {
    sendBatch();
    parentPort!.postMessage("done");
  }
});
