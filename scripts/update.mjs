import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

// The bot ID stays the same when its owner or display name changes.
const publisherId = 353708205;
const repository = "ahamica/aha-releases";
const versionPattern = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

export async function update(cask, release, download) {
  if (
    release?.author?.id !== publisherId ||
    release.draft !== false ||
    release.prerelease !== false ||
    typeof release.tag_name !== "string" ||
    !versionPattern.test(release.tag_name) ||
    !Array.isArray(release.assets)
  ) {
    throw new Error("Expected a stable Aha release from the release publisher");
  }

  const version = release.tag_name.slice(1);
  const name = `Aha_${version}_aarch64.dmg`;
  const url = `https://github.com/${repository}/releases/download/v${version}/${name}`;
  const asset = release.assets.find((item) => item?.name === name);
  if (
    asset?.uploader?.id !== publisherId ||
    asset.browser_download_url !== url ||
    asset.state !== "uploaded" ||
    typeof asset.digest !== "string" ||
    !/^sha256:[a-f0-9]{64}$/.test(asset.digest)
  ) {
    throw new Error("Missing or invalid Apple Silicon installer");
  }

  const current = cask.match(
    /^  version "([^"]+)"\n  sha256 "([a-f0-9]{64})"$/m,
  );
  if (!current || !versionPattern.test(`v${current[1]}`)) {
    throw new Error("Invalid cask format");
  }

  const digest = asset.digest.slice(7);
  if (version === current[1]) {
    if (digest !== current[2]) {
      throw new Error("Published checksum changed for the same version");
    }
    return cask;
  }

  const previous = current[1].split(".").map(BigInt);
  const next = version.split(".").map(BigInt);
  const index = next.findIndex((part, i) => part !== previous[i]);
  if (next[index] < previous[index]) {
    throw new Error("Refusing to downgrade Aha");
  }

  const hash = createHash("sha256");
  for await (const chunk of await download(url)) {
    hash.update(chunk);
  }
  if (hash.digest("hex") !== digest) {
    throw new Error("Installer checksum mismatch");
  }

  return cask.replace(
    current[0],
    `  version "${version}"\n  sha256 "${digest}"`,
  );
}

async function main() {
  const path = new URL("../Casks/aha.rb", import.meta.url);
  const cask = await readFile(path, "utf8");
  const release = JSON.parse(await readFile(process.argv[2], "utf8"));
  const result = await update(cask, release, async (url) => {
    const response = await fetch(url);
    if (!response.ok || !response.body) {
      throw new Error(`Installer download failed (HTTP ${response.status})`);
    }
    return response.body;
  });

  if (result !== cask) {
    await writeFile(path, result);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
