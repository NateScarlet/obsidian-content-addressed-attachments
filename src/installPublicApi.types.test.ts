/* eslint-disable import/no-nodejs-modules -- 测试需复制独立声明到隔离目录并调用 TypeScript 编译器 */
import { mkdtempSync, copyFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

const DECLARATION = "types/content-addressed-attachments-api.d.ts";

function compileVirtual(
	virtualPath: string,
	source: string,
	options: ts.CompilerOptions,
): string[] {
	const host = ts.createCompilerHost(options);
	const normalize = (file: string) =>
		file.split(String.fromCharCode(92)).join("/");
	const normalizedVirtual = normalize(virtualPath);
	const getSourceFile = host.getSourceFile.bind(host);
	host.getSourceFile = (fileName, languageVersion, ...rest) =>
		normalize(fileName) === normalizedVirtual
			? ts.createSourceFile(fileName, source, languageVersion)
			: getSourceFile(fileName, languageVersion, ...rest);
	const readFile = host.readFile.bind(host);
	host.readFile = (fileName) =>
		normalize(fileName) === normalizedVirtual ? source : readFile(fileName);
	const fileExists = host.fileExists.bind(host);
	host.fileExists = (fileName) =>
		normalize(fileName) === normalizedVirtual || fileExists(fileName);
	const program = ts.createProgram([virtualPath], options, host);
	return ts
		.getPreEmitDiagnostics(program)
		.map((d) => ts.flattenDiagnosticMessageText(d.messageText, "; "));
}

describe("独立类型声明", () => {
	it("运行时挂载对象与声明文件的公开类型一致", () => {
		const virtualPath = join(
			process.cwd(),
			"src",
			"__publicApiTypeCheck.ts",
		);
		const source = [
			"import installPublicApi from " +
				JSON.stringify("./installPublicApi") +
				";",
			"import type { ContentAddressedAttachmentsApi } from " +
				JSON.stringify("../types/content-addressed-attachments-api") +
				";",
			"const mounted = installPublicApi({ target: {}, resolveURL: async () => undefined });",
			"export const api: ContentAddressedAttachmentsApi = mounted.api;",
		].join(String.fromCharCode(10));
		expect(
			compileVirtual(virtualPath, source, {
				noEmit: true,
				strict: true,
				skipLibCheck: true,
				module: ts.ModuleKind.ESNext,
				moduleResolution: ts.ModuleResolutionKind.Bundler,
				target: ts.ScriptTarget.ESNext,
				paths: { "#src/*": [join(process.cwd(), "src", "*")] },
			}),
		).toEqual([]);
	}, 20000);

	it("仅复制 .d.ts 到隔离目录即可通过类型检查，且不依赖第三方类型", () => {
		const source = ts.sys.readFile(DECLARATION);
		expect(source).toBeDefined();
		// 声明文件自身不得引用外部模块，否则单独复制后无法编译
		expect(source).not.toContain("import ");
		expect(source).not.toContain(" from ");

		const dir = mkdtempSync(join(tmpdir(), "caa-api-types-"));
		copyFileSync(
			DECLARATION,
			join(dir, "content-addressed-attachments-api.d.ts"),
		);
		const consumer = join(dir, "consumer.ts");
		writeFileSync(
			consumer,
			[
				"import type { ContentAddressedAttachmentsApi, ResolvedAttachment } from " +
					JSON.stringify("./content-addressed-attachments-api") +
					";",
				"declare const api: ContentAddressedAttachmentsApi;",
				"export async function check(): Promise<ResolvedAttachment | undefined> {",
				"  return api.resolveURL(" +
					JSON.stringify("ipfs://bafk") +
					");",
				"}",
			].join(String.fromCharCode(10)),
			"utf8",
		);

		const program = ts.createProgram([consumer], {
			noEmit: true,
			strict: true,
			types: [],
			typeRoots: [],
			skipLibCheck: false,
		});
		const diagnostics = ts.getPreEmitDiagnostics(program);
		expect(
			diagnostics.map((d) =>
				ts.flattenDiagnosticMessageText(d.messageText, "; "),
			),
		).toEqual([]);
	}, 20000);
});
