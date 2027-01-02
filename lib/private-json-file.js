"use strict";

const fsp = require("node:fs/promises");
const path = require("node:path");

async function writePrivateData(file, content) {
  await fsp.mkdir(path.dirname(file), { recursive: true, mode: 0o700 });
  const temporary = `${file}.tmp`;
  await fsp.writeFile(temporary, content, { mode: 0o600 });
  await fsp.chmod(temporary, 0o600);
  await fsp.rename(temporary, file);
}

function writePrivateJson(file, value) {
  return writePrivateData(file, JSON.stringify(value));
}

// Keep the existing JSON envelope. Each 48 KiB binary block produces exactly
// 64 KiB of base64 without padding, except for the final block.
const ENCODED_BLOCK = 64 * 1024;
function* encryptedJsonChunks(packet) {
  yield `{"nonce":${JSON.stringify(packet.nonce)},"body":"`;
  const binary = Buffer.isBuffer(packet.body);
  const step = binary ? ENCODED_BLOCK / 4 * 3 : ENCODED_BLOCK;
  for (let offset = 0; offset < packet.body.length; offset += step) {
    const part = packet.body.slice(offset, offset + step);
    yield binary ? part.toString("base64") : part;
  }
  yield `","tag":${JSON.stringify(packet.tag)}}`;
}

async function readPrivateEncryptedJson(file) {
  const bytes = await fsp.readFile(file);
  // The writer emits unescaped base64 between these quotes. Only parse the
  // small envelope as text, even when the body exceeds V8's string limit.
  const marker = '"body":"';
  const position = bytes.indexOf(marker);
  if (position === -1) return JSON.parse(bytes.toString("utf8"));
  const start = position + marker.length;
  const end = bytes.indexOf('"', start);
  if (end === -1) throw new Error("invalid_packet");
  const packet = JSON.parse(bytes.toString("utf8", 0, start) + bytes.toString("utf8", end));
  const body = Buffer.alloc(Math.ceil((end - start) / 4) * 3);
  let length = 0;
  for (let offset = start; offset < end; offset += ENCODED_BLOCK) {
    const part = bytes.toString("latin1", offset, Math.min(end, offset + ENCODED_BLOCK));
    length += body.write(part, length, "base64");
  }
  return { ...packet, body: body.subarray(0, length) };
}

function writePrivateEncryptedJson(file, packet) {
  return writePrivateData(file, encryptedJsonChunks(packet));
}

module.exports = { writePrivateJson, writePrivateEncryptedJson, readPrivateEncryptedJson };
