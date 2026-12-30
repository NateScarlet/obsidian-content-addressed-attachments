/* eslint-disable import/no-nodejs-modules -- 测试需读取 tarball 并编译隔离的消费者项目 */
import { gunzipSync } from "node:zlib";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

interface TarEntry {
	name: string;
	content: string;
}

function readTarEntries(tarball: Uint8Array): TarEntry[] {
	const tar = gunzipSync(tarball);
	const entries: TarEntry[] = [];
	const nul = String.fromCharCode(0);
	for (let offset = 0; offset + 512 <= tar.length;) {
		const header = tar.subarray(offset, offset + 512);
		if (header.every((b) => b === 0)) break;
		const rawName = Buffer.from(header.subarray(0, 100)).toString("utf8");
		const name = rawName.slice(
			0,
			rawName.indexOf(nul) < 0 ? rawName.length : rawName.indexOf(nul),
		);
		const rawSize = Buffer.from(header.subarray(124, 136)).toString("utf8");
		const sizeText = rawSize
			.slice(
				0,
				rawSize.indexOf(nul) < 0
					? rawSize.length
					: rawSize.indexOf(nul),
			)
			.trim();
		const size = parseInt(sizeText || "0", 8);
		const start = offset + 512;
		entries.push({
			name,
			content: Buffer.from(tar.subarray(start, start + size)).toString(
				"utf8",
			),
		});
		offset = start + Math.ceil(size / 512) * 512;
	}
	return entries;
}

describe("buildApiTypesPackage", () => {
	it("生成仅含类型入口的 tarball，包名与版本正确且安装后 import type 可解析", async () => {
		const script = "../scripts/" + "build-api-types-package.mjs";
		// eslint-disable-next-line no-unsanitized/method -- 路径固定指向仓库内的类型包构建脚本
		const { buildApiTypesPackage } = (await import(script)) as {
			buildApiTypesPackage: (options: {
				version: string;
				outDir?: string;
			}) => Promise<{ tarballPath: string }>;
		};
		const outDir = mkdtempSync(join(tmpdir(), "caa-type-pkg-"));
		const result = await buildApiTypesPackage({ version: "1.2.3", outDir });
		const tarball = readFileSync(result.tarballPath);
		const entries = readTarEntries(tarball);

		expect(entries.map((e) => e.name)).toEqual([
			"package/package.json",
			"package/content-addressed-attachments-api.d.ts",
		]);
		const pkg = JSON.parse(entries[0].content) as Record<string, unknown>;
		expect(pkg.name).toBe("content-addressed-attachments-api");
		expect(pkg.version).toBe("1.2.3");
		expect(pkg).not.toHaveProperty("main");
		expect(pkg).not.toHaveProperty("exports.default");
		expect(entries[1].content).toContain(
			"export interface ContentAddressedAttachmentsApi",
		);
		expect(entries[1].content).toContain(
			"export interface ResolvedAttachment",
		);

		// 模拟把 tarball 解压进 node_modules 后 import type
		const projectDir = mkdtempSync(join(tmpdir(), "caa-type-consumer-"));
		const pkgDir = join(
			projectDir,
			"node_modules",
			"content-addressed-attachments-api",
		);
		mkdirSync(pkgDir, { recursive: true });
		for (const entry of entries) {
			writeFileSync(
				join(pkgDir, entry.name.slice("package/".length)),
				entry.content,
				"utf8",
			);
		}
		const consumer = join(projectDir, "consumer.ts");
		writeFileSync(
			consumer,
			[
				"import type { ContentAddressedAttachmentsApi, ResolvedAttachment } from " +
					JSON.stringify("content-addressed-attachments-api") +
					";",
				"declare const api: ContentAddressedAttachmentsApi;",
				"export const check = (): Promise<ResolvedAttachment | undefined> => api.resolveURL(" +
					JSON.stringify("ipfs://bafk") +
					");",
			].join(String.fromCharCode(10)),
			"utf8",
		);
		const program = ts.createProgram([consumer], {
			noEmit: true,
			strict: true,
			module: ts.ModuleKind.NodeNext,
			moduleResolution: ts.ModuleResolutionKind.NodeNext,
			skipLibCheck: false,
		});
		expect(
			ts
				.getPreEmitDiagnostics(program)
				.map((d) =>
					ts.flattenDiagnosticMessageText(d.messageText, "; "),
				),
		).toEqual([]);
	});
});
