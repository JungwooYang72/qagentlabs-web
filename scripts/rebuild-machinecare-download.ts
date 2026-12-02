import { createHash, randomUUID } from "node:crypto";
import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";

const oldZip = "QAgent-MachineCare-Free-0.1.0-free.2-win-x64.zip";
const newZip = "QAgent-MachineCare-Free-0.1.0-free.3-win-x64.zip";
const sourceHash = "c3ec35f90904eb6c547ac1b8c6b1b665c10c53289f1f92b7eba0b287b897fb46";
const releaseHash = "7e20eec80218f156f807a8d5a5c5ed6c553a54fe13459c480c213380cef59c10";
const releaseSize = 65_193_078;

function sha256(bytes: Buffer) {
  return createHash("sha256").update(bytes).digest("hex");
}

export function ensureMachineCareDownload(root = process.cwd()) {
  const directory = join(root, "public", "downloads", "machinecare");
  const outputPath = join(directory, newZip);
  if (existsSync(outputPath)) {
    if (sha256(readFileSync(outputPath)) !== releaseHash) {
      throw new Error("MachineCare release hash differs from the verified ZIP.");
    }
    return;
  }

  const base = readFileSync(join(directory, oldZip));
  if (sha256(base) !== sourceHash) throw new Error("MachineCare base ZIP hash differs.");
  const patch = gunzipSync(Buffer.from(readFileSync(join(root, "scripts", "machinecare-free.3.delta"), "utf8"), "base64"));
  if (patch.toString("ascii", 0, 4) !== "QMC1") throw new Error("Invalid MachineCare ZIP patch.");

  const release = Buffer.alloc(releaseSize);
  let cursor = 4;
  let written = 0;
  while (patch[cursor] !== 255) {
    const opcode = patch.readUInt8(cursor++);
    const first = patch.readUInt32LE(cursor);
    cursor += 4;
    const length = opcode === 0 ? patch.readUInt32LE(cursor) : first;
    if (opcode === 0) cursor += 4;
    if (opcode > 1 || length > releaseSize - written) throw new Error("Invalid MachineCare ZIP patch entry.");

    if (opcode === 0) {
      if (first + length > base.length) throw new Error("MachineCare ZIP copy is outside the source.");
      base.copy(release, written, first, first + length);
    } else {
      if (cursor + length > patch.length) throw new Error("MachineCare ZIP patch is truncated.");
      patch.copy(release, written, cursor, cursor + length);
      cursor += length;
    }
    written += length;
  }
  if (cursor !== patch.length - 1 || written !== releaseSize || sha256(release) !== releaseHash) {
    throw new Error("Could not reproduce the verified MachineCare ZIP.");
  }
  const tempPath = outputPath + "." + randomUUID() + ".tmp";
  try {
    writeFileSync(tempPath, release, { flag: "wx" });
    renameSync(tempPath, outputPath);
  } finally {
    rmSync(tempPath, { force: true });
  }
}
