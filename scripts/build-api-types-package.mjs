import { copyFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
	ROOT,
	isDirectInvocation,
	normalizeVersion,
	readManifestLicense,
	readManifestVersion,
	writeTarball,
} from "./package-build-utils.mjs";

const PACKAGE_NAME = "content-addressed-attachments-api";
const DECLARATION_NAME = "content-addressed-attachments-api.d.ts";
const DECLARATION_PATH = join(ROOT, "types", DECLARATION_NAME);

/** @param {{ version: string, outDir?: string }} options */
export function buildApiTypesPackage({
	version,
	outDir = join(ROOT, "dist", "api-types"),
}) {
	version = normalizeVersion(version);
	const packageJson = {
		name: PACKAGE_NAME,
		version,
		description:
			"Type declarations for the Content-Addressed Attachments public API",
		license: readManifestLicense(),
		types: "./" + DECLARATION_NAME,
		exports: { ".": { types: "./" + DECLARATION_NAME } },
		files: [DECLARATION_NAME],
	};
	const declaration = readFileSync(DECLARATION_PATH, "utf8");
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
			{ name: "package/" + DECLARATION_NAME, content: declaration },
		],
	});
	copyFileSync(DECLARATION_PATH, join(outDir, DECLARATION_NAME));
	return { tarballPath, packageJson };
}

if (isDirectInvocation(process.argv[1])) {
	const version = process.argv[2] || readManifestVersion();
	const outDir = process.argv[3] ? resolve(process.argv[3]) : undefined;
	const { tarballPath } = buildApiTypesPackage({ version, outDir });
	console.log(tarballPath);
}
