// Pipe the Next server's output or exported hosting logs into this report.
import { createInterface } from "node:readline";

const counts = new Map();
for await (const line of createInterface({ input: process.stdin })) {
  const event = line.match(/\[notebook-count\]\s+([a-z0-9.-]+)/)?.[1];
  if (event) counts.set(event, (counts.get(event) || 0) + 1);
}
for (const [event, n] of [...counts].sort()) console.log(event, n);
