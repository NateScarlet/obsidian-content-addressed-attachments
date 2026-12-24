export const SOURCE_IMAGE_VIEW_SELECTOR = ".markdown-source-view";
export const PREVIEW_IMAGE_VIEW_SELECTOR =
	".markdown-preview-view, .markdown-reading-view";

/** 判断图片位于笔记的实时预览源码视图还是阅读预览；其他位置的图片返回 undefined。 */
export default function getNoteImageView(
	element: Element,
): "source" | "preview" | undefined {
	if (element.closest(PREVIEW_IMAGE_VIEW_SELECTOR)) return "preview";
	if (element.closest(SOURCE_IMAGE_VIEW_SELECTOR)) return "source";
	return undefined;
}
