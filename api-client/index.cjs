/** 与公开附件解析接缝一致的 symbol 键 */
const PUBLIC_API_SYMBOL = Symbol.for(
	"io.github.natescarlet.obsidian-content-addressed-attachments",
);

/** 取得当前挂载的公开 API；未加载或卸载后返回 undefined，不缓存引用 */
function getContentAddressedAttachmentsApi(target) {
	const scope =
		target ?? (typeof window === "undefined" ? undefined : window);
	return scope ? scope[PUBLIC_API_SYMBOL] : undefined;
}

module.exports = { PUBLIC_API_SYMBOL, getContentAddressedAttachmentsApi };
