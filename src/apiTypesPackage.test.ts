/* eslint-disable import/no-nodejs-modules -- 测试需读取 tarball 并编译隔离的消费者项目 */
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { readTarEntries } from "../test/readTarEntries";

describe("buildApiTypesPackage", () => {
	it("生成仅含类型入口的 tarball，包名与版本正确且安装后 import type 可解析", async () => {
		const script = "../scripts/" + "build-api-types-package.mjs";
		// eslint-disable-next-line no-unsanitized/method -- 路径固定指向仓库内的类型包构建脚本
		const { buildApiTypesPackage } = (await import(script)) as {
			buildApiTypesPackage: (options: {
				version: string;
				outDir?: string;
			}) => { tarballPath: string };
		};
		const outDir = mkdtempSync(join(tmpdir(), "caa-type-pkg-"));
		const result = buildApiTypesPackage({ version: "1.2.3", outDir });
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
	}, 20000);
});
