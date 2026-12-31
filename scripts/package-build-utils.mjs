import { gzipSync } from "node:zlib";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createTar } from "./tar-utils.mjs";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export function normalizeVersion(version) {
	if (!version) {
		throw new Error("version is required");
	}
	return version.startsWith("v") ? version.slice(1) : version;
}

export function readManifestVersion() {
	return JSON.parse(readFileSync(join(ROOT, "manifest.json"), "utf8"))
		.version;
}

export function readManifestLicense() {
	return JSON.parse(readFileSync(join(ROOT, "manifest.json"), "utf8"))
		.license;
}

export function writeTarball({ outDir, packageName, version, entries }) {
	mkdirSync(outDir, { recursive: true });
	const tarballPath = join(outDir, packageName + "-" + version + ".tgz");
	writeFileSync(tarballPath, gzipSync(createTar(entries), { mtime: 0 }));
	return tarballPath;
}

export function isDirectInvocation(entryPath) {
	return (
		!!entryPath &&
		import.meta.url === pathToFileURL(resolve(entryPath)).href
	);
}
