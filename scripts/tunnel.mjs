import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const TARGET = process.env.TUNNEL_TARGET || "127.0.0.1:3000";
const keyDir = path.join(os.tmpdir(), "coolplaces-tunnel");
const keyPath = path.join(keyDir, "id_ed25519");

if (!fs.existsSync(keyPath)) {
  fs.mkdirSync(keyDir, { recursive: true });
  execFileSync("ssh-keygen", ["-t", "ed25519", "-f", keyPath, "-q", "-N", ""]);
}

console.log(`🚀 Открываю скоростной HTTPS-туннель (Pinggy TCP/443) для http://${TARGET}...`);

const child = spawn(
  "ssh",
  [
    "-T",
    "-p",
    "443",
    "-i",
    keyPath,
    "-o",
    "StrictHostKeyChecking=no",
    "-o",
    "UserKnownHostsFile=NUL",
    "-o",
    "BatchMode=yes",
    "-o",
    "ServerAliveInterval=30",
    `-R0:${TARGET}`,
    "a.pinggy.io",
  ],
  { stdio: ["ignore", "pipe", "pipe"] }
);

let announced = false;

function handleChunk(buf) {
  const text = buf.toString("utf8");
  const match = text.match(/https:\/\/[a-z0-9.-]+\.pinggy\.link/i);
  if (match && !announced) {
    announced = true;
    console.log("\n==============================================================");
    console.log(`🌍 СКОРОСТНАЯ ПУБЛИЧНАЯ ССЫЛКА: ${match[0]}`);
    console.log("==============================================================\n");
    console.log("Туннель активен. Не закрывайте процесс, пока показываете сайт.");
  }
}

child.stdout.on("data", handleChunk);
child.stderr.on("data", handleChunk);

child.on("exit", (code) => {
  console.log(`Туннель завершился (код ${code})`);
  process.exit(code ?? 0);
});
