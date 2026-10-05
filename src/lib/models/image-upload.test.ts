import assert from "node:assert/strict";
import test from "node:test";
import { uploadToSignedImageUrl, validateImageUpload } from "./image-upload.ts";

test("uploads a photo larger than the Server Action limit directly to storage", async () => {
  const file = new File([new Uint8Array(2 * 1024 * 1024)], "photo.jpg", { type: "image/jpeg" });
  assert.equal(validateImageUpload(file), null);
  let request: Request | undefined;
  await uploadToSignedImageUrl("https://storage.example/upload?token=test", file, async (url, init) => {
    request = new Request(url, init);
    return new Response('{}');
  });
  assert.equal(request?.method, "PUT");
  assert.equal(request?.headers.get("content-type"), "image/jpeg");
  assert.equal((await request?.arrayBuffer())?.byteLength, file.size);
});

test("rejects empty, oversized, and unsupported images", () => {
  assert.ok(validateImageUpload({ size: 0, type: "image/jpeg" }));
  assert.ok(validateImageUpload({ size: 21 * 1024 * 1024, type: "image/jpeg" }));
  assert.ok(validateImageUpload({ size: 100, type: "image/svg+xml" }));
  assert.equal(validateImageUpload({ size: 20 * 1024 * 1024, type: "image/webp" }), null);
});

test("turns rejected uploads into a useful error, including non-JSON failures", async () => {
  const file = new File(["image"], "photo.jpg", { type: "image/jpeg" });
  await assert.rejects(uploadToSignedImageUrl("https://storage.example/upload", file,
    async () => new Response(JSON.stringify({ message: "Storage limit exceeded" }), { status: 413 })), /Storage limit exceeded/);
  await assert.rejects(uploadToSignedImageUrl("https://storage.example/upload", file,
    async () => new Response("Bad Gateway", { status: 502 })), /502/);
});
