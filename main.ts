// One page of world news, Thursday 3 December 2026.
//
// The picture itself ships in this repository as entry.png: a newspaper
// front page drawn for this day (masthead with the date, the Fort Hood
// firing-squad story cleared for today, oil over $96, India's upper
// house voting, Warren Buffett's death at 96, Kim Jong Un's state visit
// to China, the UN Lebanon report, and a markets strip). This program
// only carries that picture to the output directory. It reads the file,
// checks it against the competition's gate first, writes it out, reads
// the copy back to prove the bytes landed exactly, and prints a sha256
// so the two runs can be compared. Node 22, standard library only, no
// network, nothing to install.
//
// Run it locally the way the grader does, with MAKEFUN_OUTPUT_DIR
// standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The gate's limits for this competition: one PNG or JPEG, at most
// 1 MiB, at most 1024 by 1024 pixels, written out as entry.png.
const MAX_BYTES = 1024 * 1024;
const MAX_EDGE = 1024;

// A PNG starts with these eight bytes; a JPEG starts with 0xFF 0xD8.
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG_MAGIC = Buffer.from([0xff, 0xd8]);

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const TARGET = join(OUT_DIR, "entry.png");

const shipped = readFileSync(new URL("./entry.png", import.meta.url));

// Work out what kind of image this is and how big it is in pixels.
// For a PNG the size sits in the IHDR chunk: width at bytes 16..20 and
// height at bytes 20..24. A JPEG is not expected here, so its size is
// left unchecked beyond the magic bytes.
function describe(buf) {
  if (buf.subarray(0, PNG_MAGIC.length).equals(PNG_MAGIC)) {
    if (buf.length < 24 || buf.toString("ascii", 12, 16) !== "IHDR") {
      return { kind: "png-broken", width: 0, height: 0 };
    }
    return {
      kind: "png",
      width: buf.readUInt32BE(16),
      height: buf.readUInt32BE(20),
    };
  }
  if (buf.subarray(0, JPEG_MAGIC.length).equals(JPEG_MAGIC)) {
    return { kind: "jpeg", width: 0, height: 0 };
  }
  return { kind: "unknown", width: 0, height: 0 };
}

const info = describe(shipped);
const problems = [];
if (info.kind === "unknown") {
  problems.push("entry.png is neither a PNG nor a JPEG file");
}
if (info.kind === "png-broken") {
  problems.push("entry.png is a PNG without a readable IHDR chunk");
}
if (shipped.length > MAX_BYTES) {
  problems.push(
    `entry.png is ${shipped.length} bytes, over the ${MAX_BYTES} byte limit`,
  );
}
if (
  info.kind === "png" &&
  (info.width > MAX_EDGE || info.height > MAX_EDGE)
) {
  problems.push(
    `entry.png is ${info.width}x${info.height}, over the ${MAX_EDGE}x${MAX_EDGE} limit`,
  );
}
if (problems.length > 0) {
  for (const problem of problems) console.error(problem);
  process.exit(1);
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(TARGET, shipped);

// The grader runs this program twice and both runs must write the same
// bytes, so confirm the copy on disk is exactly the file that shipped.
const landed = readFileSync(TARGET);
if (!landed.equals(shipped)) {
  console.error("the entry.png written to the output differs from the shipped file");
  process.exit(1);
}

const sizeText =
  info.kind === "png" ? `${info.width}x${info.height} pixels` : info.kind;
console.log(
  `wrote ${TARGET}: ${shipped.length} bytes, ${sizeText}, ` +
    `sha256 ${createHash("sha256").update(landed).digest("hex")}`,
);
