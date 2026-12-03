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
// height at bytes 20..24, and a complete file ends with the IEND chunk.
// For a JPEG the size sits in its first frame header (SOF0, SOF1 or
// SOF2), found by walking the markers.
function describe(buf) {
  if (buf.subarray(0, PNG_MAGIC.length).equals(PNG_MAGIC)) {
    if (buf.length < 24 || buf.toString("ascii", 12, 16) !== "IHDR") {
      return { kind: "png-broken", width: 0, height: 0 };
    }
    if (!buf.subarray(buf.length - 12).equals(PNG_IEND)) {
      return { kind: "png-broken", width: 0, height: 0 };
    }
    return {
      kind: "png",
      width: buf.readUInt32BE(16),
      height: buf.readUInt32BE(20),
    };
  }
  if (buf.subarray(0, JPEG_MAGIC.length).equals(JPEG_MAGIC)) {
    const size = jpegSize(buf);
    return { kind: "jpeg", width: size.width, height: size.height };
  }
  return { kind: "unknown", width: 0, height: 0 };
}

// The last twelve bytes of a complete PNG are its IEND chunk: a zero
// length, the letters IEND, and the fixed CRC AE 42 60 82. Without it
// the file was cut off mid-write.
const PNG_IEND = Buffer.from([
  0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82,
]);

// Walk a JPEG's markers until its first frame header (SOF0, SOF1 or
// SOF2): after the two marker bytes and the two length bytes come one
// byte of precision, then height (2 bytes) and width (2 bytes). Each
// segment is skipped by its declared length; standalone markers (TEM,
// RSTn, SOI, EOI) carry no length. Stop at the scan data (SOS) or at
// anything that is not a marker, and report no size in that case.
function jpegSize(buf) {
  let i = 2; // past the SOI marker
  while (i + 9 <= buf.length) {
    if (buf[i] !== 0xff) return { width: 0, height: 0 };
    const marker = buf[i + 1];
    if (marker === 0xff) {
      i += 1; // padding byte, the marker follows it
      continue;
    }
    if (marker === 0xda) return { width: 0, height: 0 }; // SOS
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      return {
        height: buf.readUInt16BE(i + 5),
        width: buf.readUInt16BE(i + 7),
      };
    }
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
      i += 2;
      continue;
    }
    const len = buf.readUInt16BE(i + 2);
    if (len < 2) return { width: 0, height: 0 };
    i += 2 + len;
  }
  return { width: 0, height: 0 };
}

const info = describe(shipped);
const problems = [];
if (info.kind === "unknown") {
  problems.push("entry.png is neither a PNG nor a JPEG file");
}
if (info.kind === "png-broken") {
  problems.push("entry.png is a PNG with a broken header or a missing IEND trailer");
}
if (shipped.length > MAX_BYTES) {
  problems.push(
    `entry.png is ${shipped.length} bytes, over the ${MAX_BYTES} byte limit`,
  );
}
if (
  (info.kind === "png" || info.kind === "jpeg") &&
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
  info.width > 0 ? `${info.width}x${info.height} pixels` : info.kind;
console.log(
  `wrote ${TARGET}: ${shipped.length} bytes, ${sizeText}, ` +
    `sha256 ${createHash("sha256").update(landed).digest("hex")}`,
);
