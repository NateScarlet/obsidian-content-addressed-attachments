import type { ResolveURLResult } from "../URLResolver";

/** 解析层为 UI 展示生成的 data: 错误占位图不是附件内容，公开接缝与 CLI 均需拒绝 */
export default function assertNotErrorPlaceholder(
	resolved: ResolveURLResult,
	rawURL: string,
): void {
	if (resolved.url.startsWith("data:")) {
		throw new Error(
			"resolveURL returned an error placeholder for " + rawURL,
		);
	}
}
