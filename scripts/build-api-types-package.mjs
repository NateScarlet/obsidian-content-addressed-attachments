import { gzipSync } from "node:zlib";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PACKAGE_NAME = "content-addressed-attachments-api";
const DECLARATION_NAME = "content-addressed-attachments-api.d.ts";
const DECLARATION_PATH = join(ROOT, "types", DECLARATION_NAME);

function writeOctal(header, offset, length, value) {
	header.write(
		value.toString(8).padStart(length - 1, "0") + String.fromCharCode(0),
		offset,
		length,
		"ascii",
	);
}

/** 生成 POSIX ustar 归档，避免依赖外部 tar/pack 进程 */
function createTar(entries) {
	const blocks = [];
	for (const { name, content } of entries) {
		const bytes = Buffer.from(content, "utf8");
		const header = Buffer.alloc(512);
		Buffer.from(name, "utf8").copy(header, 0, 0, 100);
		writeOctal(header, 100, 8, 0o644);
		writeOctal(header, 108, 8, 0);
		writeOctal(header, 116, 8, 0);
		writeOctal(header, 124, 12, bytes.length);
		writeOctal(header, 136, 12, 0);
		header.write("0", 156, 1, "ascii");
		header.write("ustar" + String.fromCharCode(0), 257, 6, "ascii");
		header.write("00", 263, 2, "ascii");
		header.fill(0x20, 148, 156);
		let checksum = 0;
		for (const byte of header) checksum += byte;
		writeOctal(header, 148, 8, checksum);
		blocks.push(header, bytes);
		const padding = (512 - (bytes.length % 512)) % 512;
		if (padding > 0) blocks.push(Buffer.alloc(padding));
	}
	blocks.push(Buffer.alloc(1024));
	return Buffer.concat(blocks);
}

/** @param {{ version: string, outDir?: string }} options */
export async function buildApiTypesPackage({
	version,
	outDir = join(ROOT, "dist", "api-types"),
}) {
	version = version.startsWith("v") ? version.slice(1) : version;
	if (!version) {
		throw new Error("version is required");
	}
	const manifest = JSON.parse(
		readFileSync(join(ROOT, "manifest.json"), "utf8"),
	);
	const packageJson = {
		name: PACKAGE_NAME,
		version,
		description:
			"Type declarations for the Content-Addressed Attachments public API",
		license: manifest.license,
		types: "./" + DECLARATION_NAME,
		exports: { ".": { types: "./" + DECLARATION_NAME } },
		files: [DECLARATION_NAME],
	};
	const declaration = readFileSync(DECLARATION_PATH, "utf8");
	const tar = createTar([
		{
			name: "package/package.json",
			content:
				JSON.stringify(packageJson, null, 2) + String.fromCharCode(10),
		},
		{ name: "package/" + DECLARATION_NAME, content: declaration },
	]);
	mkdirSync(outDir, { recursive: true });
	const tarballPath = join(outDir, PACKAGE_NAME + "-" + version + ".tgz");
	writeFileSync(tarballPath, gzipSync(tar, { mtime: 0 }));
	copyFileSync(DECLARATION_PATH, join(outDir, DECLARATION_NAME));
	return { tarballPath, packageJson };
}

if (
	process.argv[1] &&
	import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
	const version =
		process.argv[2] ||
		JSON.parse(readFileSync(join(ROOT, "manifest.json"), "utf8")).version;
	const outDir = process.argv[3] ? resolve(process.argv[3]) : undefined;
	const { tarballPath } = await buildApiTypesPackage({ version, outDir });
	console.log(tarballPath);
}
