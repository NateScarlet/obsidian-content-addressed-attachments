import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
	ROOT,
	isDirectInvocation,
	normalizeVersion,
	readManifestLicense,
	readManifestVersion,
	writeTarball,
} from "./package-build-utils.mjs";

const PACKAGE_NAME = "content-addressed-attachments-api";
const CLIENT_DIR = join(ROOT, "api-client");

/** @param {{ version: string, outDir?: string }} options */
export function buildApiClientPackage({
	version,
	outDir = join(ROOT, "dist", "api-client"),
}) {
	version = normalizeVersion(version);
	const packageJson = {
		name: PACKAGE_NAME,
		version,
		description:
			"Public API and typed helper for Content-Addressed Attachments",
		license: readManifestLicense(),
		type: "module",
		main: "./index.cjs",
		module: "./index.mjs",
		types: "./index.d.ts",
		exports: {
			".": {
				types: "./index.d.ts",
				import: "./index.mjs",
				require: "./index.cjs",
			},
		},
		files: ["index.mjs", "index.cjs", "index.d.ts"],
	};
	const tarballPath = writeTarball({
		outDir,
		packageName: PACKAGE_NAME,
		version,
		entries: [
			{
				name: "package/package.json",
				content:
					JSON.stringify(packageJson, null, 2) +
					String.fromCharCode(10),
			},
			{
				name: "package/index.mjs",
				content: readFileSync(join(CLIENT_DIR, "index.mjs"), "utf8"),
			},
			{
				name: "package/index.cjs",
				content: readFileSync(join(CLIENT_DIR, "index.cjs"), "utf8"),
			},
			{
				name: "package/index.d.ts",
				content: readFileSync(join(CLIENT_DIR, "index.d.ts"), "utf8"),
			},
		],
	});
	return { tarballPath, packageJson };
}

if (isDirectInvocation(process.argv[1], import.meta.url)) {
	const version = process.argv[2] || readManifestVersion();
	const outDir = process.argv[3] ? resolve(process.argv[3]) : undefined;
	const { tarballPath } = buildApiClientPackage({ version, outDir });
	console.log(tarballPath);
}
