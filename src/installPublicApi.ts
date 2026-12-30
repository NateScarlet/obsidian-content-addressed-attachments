import type { ResolveURLResult } from "./URLResolver";
import assertNotErrorPlaceholder from "./utils/assertNotErrorPlaceholder";
import isSupportedAttachmentURL from "./utils/isSupportedAttachmentURL";

export const PUBLIC_API_SYMBOL = Symbol.for(
	"io.github.natescarlet.obsidian-content-addressed-attachments",
);

export interface PublicApiDeps {
	target: object;
	resolveURL: (rawURL: string) => Promise<ResolveURLResult | undefined>;
}

/** 将窗口级公开接缝挂载到 target，返回按槽位归属判断的卸载器 */
export default function installPublicApi({
	target,
	resolveURL,
}: PublicApiDeps) {
	const api = {
		async resolveURL(rawURL: string) {
			if (
				typeof rawURL !== "string" ||
				!isSupportedAttachmentURL(rawURL)
			) {
				throw new Error(
					"Unsupported URL for public API: " +
						String(rawURL) +
						". Only ipfs:// and internal.ipfs-locked: URLs are supported.",
				);
			}
			// 内部错误（如 DecryptionFailedError）带有 CAS 路径等内部字段，
			// 公开 API 只以普通 Error 告知失败，不泄漏内部错误类型与细节
			let resolved: ResolveURLResult | undefined;
			try {
				resolved = await resolveURL(rawURL);
			} catch {
				throw new Error("Failed to resolve attachment URL: " + rawURL);
			}
			if (!resolved) return undefined;
			assertNotErrorPlaceholder(resolved, rawURL);
			return { url: resolved.url, cid: resolved.cid.toString() };
		},
	};
	const slot = target as Record<symbol, unknown>;
	slot[PUBLIC_API_SYMBOL] = api;
	return {
		api,
		[Symbol.dispose](): void {
			if (slot[PUBLIC_API_SYMBOL] === api) {
				delete slot[PUBLIC_API_SYMBOL];
			}
		},
	};
}
