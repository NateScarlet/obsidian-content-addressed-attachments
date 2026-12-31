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

const PACKAGE_NAME = "content-addressed-attachments-api-client";
const CLIENT_DIR = join(ROOT, "api-client");
const BASE_DECLARATION = join(
	ROOT,
	"types",
	"content-addressed-attachments-api.d.ts",
);

const CLIENT_DECLARATION =
	`
export declare const PUBLIC_API_SYMBOL: unique symbol;
export declare function getContentAddressedAttachmentsApi(
  target?: Window,
): ContentAddressedAttachmentsApi | undefined;

declare global {
  interface Window {
    [PUBLIC_API_SYMBOL]?: ContentAddressedAttachmentsApi;
  }
}
`.trimStart() + String.fromCharCode(10);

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
			"Typed helper to access the Content-Addressed Attachments public API",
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
	const declaration =
		readFileSync(BASE_DECLARATION, "utf8") + CLIENT_DECLARATION;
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
			{ name: "package/index.d.ts", content: declaration },
		],
	});
	return { tarballPath, packageJson };
}

if (isDirectInvocation(process.argv[1])) {
	const version = process.argv[2] || readManifestVersion();
	const outDir = process.argv[3] ? resolve(process.argv[3]) : undefined;
	const { tarballPath } = buildApiClientPackage({ version, outDir });
	console.log(tarballPath);
}
