import { createReadStream } from "node:fs";
import { open } from "node:fs/promises";
import { Readable } from "node:stream";

export async function readFileRange(
  filePath: string,
  start: number,
  end: number
): Promise<Buffer> {
  const chunkSize = end - start + 1;
  const buffer = Buffer.alloc(chunkSize);
  const file = await open(filePath, "r");
  try {
    const { bytesRead } = await file.read(buffer, 0, chunkSize, start);
    return buffer.subarray(0, bytesRead);
  } finally {
    await file.close();
  }
}

export function streamFile(filePath: string, highWaterMark = 64 * 1024): ReadableStream<Uint8Array> {
  return Readable.toWeb(createReadStream(filePath, { highWaterMark })) as ReadableStream<Uint8Array>;
}
