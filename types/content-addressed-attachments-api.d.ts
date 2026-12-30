/** 可被 Obsidian 渲染进程展示或 fetch 的真实附件结果 */
export interface ResolvedAttachment {
	/** 当前 Obsidian 渲染进程可用于展示或 fetch 真实附件的资源 URL */
	url: string;
	/** 内容 CID 字符串 */
	cid: string;
}

/** 挂载在 window[Symbol.for("io.github.natescarlet.obsidian-content-addressed-attachments")] 上的公开 API */
export interface ContentAddressedAttachmentsApi {
	resolveURL(rawURL: string): Promise<ResolvedAttachment | undefined>;
}
