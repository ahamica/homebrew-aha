import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { update } from "./update.mjs";

const cask = `  version "0.1.9"\n  sha256 "${"0".repeat(64)}"`;
const author = { id: 353708205, login: "ahamica-release-publisher[bot]" };
const hash = createHash("sha256").update("installer").digest("hex");
const asset = {
  name: "Aha_0.1.10_aarch64.dmg",
  browser_download_url:
    "https://github.com/ahamica/aha-releases/releases/download/v0.1.10/Aha_0.1.10_aarch64.dmg",
  uploader: author,
  state: "uploaded",
  digest: `sha256:${hash}`,
};
const release = {
  author,
  tag_name: "v0.1.10",
  draft: false,
  prerelease: false,
  assets: [asset],
};

test("verifies the DMG before advancing and skips repeat downloads", async () => {
  const result = await update(cask, release, (url) => {
    assert.equal(url, asset.browser_download_url);
    return ["install", "er"];
  });
  assert.equal(result, `  version "0.1.10"\n  sha256 "${hash}"`);
  assert.equal(await update(result, release, assert.fail), result);
});

test("rejects untrusted or incomplete releases before downloading", async () => {
  for (const change of [
    { draft: true },
    { prerelease: true },
    { author: null },
    { author: { ...author, id: 1 } },
    { assets: [{ ...asset, uploader: { ...author, id: 1 } }] },
    { tag_name: "v1.0.0-rc" },
    { assets: [] },
    { assets: [{ ...asset, browser_download_url: "https://example.com" }] },
  ]) {
    await assert.rejects(
      update(cask, { ...release, ...change }, assert.fail),
      /Expected|invalid/,
    );
  }
});

test("blocks downgrades, replacements and corrupted downloads", async () => {
  await assert.rejects(
    update(cask.replace("0.1.9", "0.2.0"), release, assert.fail),
    /downgrade/,
  );
  await assert.rejects(
    update(cask.replace("0.1.9", "0.1.10"), release, assert.fail),
    /changed/,
  );
  await assert.rejects(
    update(cask, release, () => ["broken"]),
    /mismatch/,
  );
});
