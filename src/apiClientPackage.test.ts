/* eslint-disable import/no-nodejs-modules -- 测试需解压 tarball、执行 CJS/ESM 并调用 TypeScript 编译器 */
import { createRequire } from "node:module";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";
import { readTarEntries } from "../test/readTarEntries";

interface ApiClientModule {
	PUBLIC_API_SYMBOL: symbol;
	getContentAddressedAttachmentsApi: (target?: object) => unknown;
}

const SYMBOL_KEY =
	"io.github.natescarlet.obsidian-content-addressed-attachments";

describe("content-addressed-attachments-api-client", () => {
	it("ESM 与 CJS 入口均导出正确的 symbol 与无缓存的获取函数", async () => {
		const esmURL = pathToFileURL(
			join(process.cwd(), "api-client", "index.mjs"),
		).href;
		// eslint-disable-next-line no-unsanitized/method -- 路径固定指向仓库内实现
		const esm = (await import(esmURL)) as ApiClientModule;
		const cjs = createRequire(import.meta.url)(
			join(process.cwd(), "api-client", "index.cjs"),
		) as ApiClientModule;

		for (const mod of [esm, cjs]) {
			expect(mod.PUBLIC_API_SYMBOL).toBe(Symbol.for(SYMBOL_KEY));
			const target: Record<symbol, unknown> = {};
			expect(
				mod.getContentAddressedAttachmentsApi(target),
			).toBeUndefined();
			const api = { resolveURL: () => Promise.resolve(undefined) };
			target[mod.PUBLIC_API_SYMBOL] = api;
			expect(mod.getContentAddressedAttachmentsApi(target)).toBe(api);
			delete target[mod.PUBLIC_API_SYMBOL];
			expect(
				mod.getContentAddressedAttachmentsApi(target),
			).toBeUndefined();
		}
	}, 20000);

	it("无 window 环境下无参调用返回 undefined 而非抛错", async () => {
		vi.stubGlobal("window", undefined);
		try {
			const esmURL = pathToFileURL(
				join(process.cwd(), "api-client", "index.mjs"),
			).href;
			// eslint-disable-next-line no-unsanitized/method -- 路径固定指向仓库内实现
			const esm = (await import(esmURL)) as ApiClientModule;
			const cjs = createRequire(import.meta.url)(
				join(process.cwd(), "api-client", "index.cjs"),
			) as ApiClientModule;

			for (const mod of [esm, cjs]) {
				expect(mod.getContentAddressedAttachmentsApi()).toBeUndefined();
			}
		} finally {
			vi.unstubAllGlobals();
		}
	});

	it("生成仅含运行时获取函数与类型的 tarball，安装后 import/require 与 Window 类型均可用", async () => {
		const script = "../scripts/" + "build-api-client-package.mjs";
		// eslint-disable-next-line no-unsanitized/method -- 路径固定指向仓库内的构建脚本
		const { buildApiClientPackage } = (await import(script)) as {
			buildApiClientPackage: (options: {
				version: string;
				outDir?: string;
			}) => { tarballPath: string };
		};
		const outDir = mkdtempSync(join(tmpdir(), "caa-client-pkg-"));
		const { tarballPath } = buildApiClientPackage({
			version: "1.2.3",
			outDir,
		});
		const entries = readTarEntries(readFileSync(tarballPath));

		expect(entries.map((e) => e.name)).toEqual([
			"package/package.json",
			"package/index.mjs",
			"package/index.cjs",
			"package/index.d.ts",
		]);
		const pkg = JSON.parse(entries[0].content) as Record<string, unknown>;
		expect(pkg.name).toBe("content-addressed-attachments-api-client");
		expect(pkg.version).toBe("1.2.3");
		expect(pkg).not.toHaveProperty("dependencies");

		// 模拟把 tarball 解压进 node_modules 后 import type 与 window[PUBLIC_API_SYMBOL]
		const projectDir = mkdtempSync(join(tmpdir(), "caa-client-consumer-"));
		const pkgDir = join(
			projectDir,
			"node_modules",
			"content-addressed-attachments-api-client",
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
				"import { PUBLIC_API_SYMBOL, getContentAddressedAttachmentsApi } from " +
					JSON.stringify("content-addressed-attachments-api-client") +
					";",
				"import type { ContentAddressedAttachmentsApi, ResolvedAttachment } from " +
					JSON.stringify("content-addressed-attachments-api-client") +
					";",
				"const fromWindow: ContentAddressedAttachmentsApi | undefined = window[PUBLIC_API_SYMBOL];",
				"const fromHelper: ContentAddressedAttachmentsApi | undefined = getContentAddressedAttachmentsApi();",
				"export const check = (): Promise<ResolvedAttachment | undefined> | undefined =>",
				"  (fromWindow ?? fromHelper)?.resolveURL(" +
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
