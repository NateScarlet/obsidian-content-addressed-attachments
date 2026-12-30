/** 公开接缝与 CLI 共用的附件 URL 白名单：仅承诺这两种协议 */
const SUPPORTED_PREFIXES = ["ipfs://", "internal.ipfs-locked:"] as const;

export default function isSupportedAttachmentURL(rawURL: string): boolean {
	return SUPPORTED_PREFIXES.some((prefix) => rawURL.startsWith(prefix));
}
