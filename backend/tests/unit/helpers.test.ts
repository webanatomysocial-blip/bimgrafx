import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { detectFormat } from "../../src/services/media.service";
import { sanitizeRichText } from "../../src/utils/sanitize";
import { slugify } from "../../src/utils/slug";
import { readingTimeMinutes } from "../../src/utils/text";
import { toWholeSecond } from "../../src/utils/time";
import { makePagination, offsetFor } from "../../src/utils/pagination";

const pad = (bytes: number[], length = 32) => Buffer.from([...bytes, ...new Array(Math.max(0, length - bytes.length)).fill(0)]);

describe("detectFormat reads the real bytes, not the claimed type", () => {
  it("recognises the supported image, PDF and video signatures", () => {
    assert.equal(detectFormat(pad([0xff, 0xd8, 0xff, 0xe0])), "jpeg");
    assert.equal(detectFormat(pad([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), "png");
    assert.equal(detectFormat(Buffer.from("RIFF0000WEBPVP8 ", "latin1")), "webp");
    assert.equal(detectFormat(Buffer.from("GIF89a\x01\x00\x01\x00\x80\x00\x00", "latin1")), "gif");
    assert.equal(detectFormat(Buffer.from("%PDF-1.7\n%...", "latin1")), "pdf");
    assert.equal(detectFormat(Buffer.from("\x00\x00\x00\x18ftypisom\x00\x00\x02\x00", "latin1")), "mp4");
  });

  it("rejects SVG, HTML, scripts and HEIC-style ftyp brands", () => {
    assert.equal(detectFormat(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>')), null);
    assert.equal(detectFormat(Buffer.from("<!DOCTYPE html><html><body>x</body></html>")), null);
    assert.equal(detectFormat(Buffer.from("#!/bin/sh\necho hi\n")), null);
    assert.equal(detectFormat(Buffer.from("\x00\x00\x00\x18ftypheic\x00\x00\x00\x00", "latin1")), null);
  });

  it("returns null for files too short to classify", () => {
    assert.equal(detectFormat(Buffer.from([0xff, 0xd8])), null);
  });
});

describe("sanitizeRichText", () => {
  it("removes scripts, event handlers and unsafe link schemes", () => {
    const out = sanitizeRichText('<p onclick="x()">Hi</p><script>alert(1)</script><a href="javascript:alert(1)">bad</a>');
    assert.ok(!out.includes("script"));
    assert.ok(!out.includes("onclick"));
    assert.ok(!out.includes("javascript:"));
    assert.ok(out.includes("Hi"));
  });

  it("keeps editor formatting and text alignment, forces rel on links", () => {
    const out = sanitizeRichText('<h2 style="text-align: center">Title</h2><a href="https://example.com" target="_blank">x</a>');
    assert.match(out, /<h2 style="text-align:\s?center">Title<\/h2>/);
    assert.ok(out.includes('rel="noopener noreferrer"'));
    assert.ok(out.includes('target="_blank"'));
  });

  it("drops styles other than text-align", () => {
    const out = sanitizeRichText('<p style="color: red; text-align: left">x</p>');
    assert.ok(!out.includes("color"));
    assert.match(out, /text-align:\s?left/);
  });
});

describe("slugify and reading time", () => {
  it("makes URL-safe slugs and falls back when nothing is left", () => {
    assert.equal(slugify("Hello, World! Café"), "hello-world-cafe");
    assert.equal(slugify("***"), "item");
  });

  it("estimates reading time at 200 words per minute, minimum one minute", () => {
    assert.equal(readingTimeMinutes(""), 0);
    assert.equal(readingTimeMinutes("<p>short</p>"), 1);
    const words = Array.from({ length: 401 }, () => "word").join(" ");
    assert.equal(readingTimeMinutes(`<p>${words}</p>`), 3);
  });
});

describe("publish timestamps", () => {
  it("truncates fractional seconds so MySQL DATETIME does not round them into the future", () => {
    const truncated = toWholeSecond(new Date("2026-01-01T12:00:00.600Z"));
    assert.equal(truncated.toISOString(), "2026-01-01T12:00:00.000Z");
  });
});

describe("pagination", () => {
  it("computes totals and offsets", () => {
    assert.deepEqual(makePagination(2, 20, 41), { page: 2, limit: 20, total: 41, totalPages: 3 });
    assert.deepEqual(makePagination(1, 20, 0), { page: 1, limit: 20, total: 0, totalPages: 1 });
    assert.equal(offsetFor(3, 20), 40);
  });
});
