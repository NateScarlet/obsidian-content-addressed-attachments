import { EditorView } from "@codemirror/view";
import type { TFile } from "obsidian";
import type { LockManager } from "../LockManager";
import type { ResolveURLResult } from "../URLResolver";
import type { ImageMenuActions } from "../ImageContextMenu";
import defineLocales from "../utils/defineLocales";
import { PREVIEW_IMAGE_VIEW_SELECTOR } from "../utils/getNoteImageView";

const { t } = defineLocales({
	en: {
		imageUnavailable: "Image is not available to copy",
		noActiveNote: "No active note to edit",
		imageLinkNotFound: "Could not find the image link in the active note",
	},
	zh: {
		imageUnavailable: "没有可供复制的图片",
		noActiveNote: "没有正在编辑的笔记",
		imageLinkNotFound: "未在当前笔记中找到该图片链接",
	},
});

export interface ImageMenuActionsDeps {
	getActiveFile(): TFile | null;
	readNote(file: TFile): Promise<string>;
	readBinary(path: string): Promise<ArrayBuffer>;
	fetchResourceBlob(url: string): Promise<Blob>;
	lockManager: Pick<
		LockManager,
		"lockLink" | "unlockLink" | "findLinkAtOffset"
	>;
	resolveURL(rawURL: string): Promise<ResolveURLResult | undefined>;
	rasterizeToPng(blob: Blob): Promise<Blob>;
	writePng(png: Blob): Promise<void>;
	copyText(text: string): Promise<void>;
}

type ParsedImageLink = NonNullable<ReturnType<LockManager["findLinkAtOffset"]>>;

/** 取得当前显示内容对应的原始字节：解密后的 blob 直接读取，本地资源从解析路径读取。 */
async function readDisplayedImageBlob(
	deps: ImageMenuActionsDeps,
	result: ResolveURLResult,
): Promise<Blob> {
	if (
		result.url.startsWith("blob:") ||
		result.url.startsWith("data:") ||
		!result.path
	) {
		return await deps.fetchResourceBlob(result.url);
	}
	const bytes = await deps.readBinary(result.path);
	return new Blob([bytes]);
}

/** 在实时预览中优先用 CodeMirror 的 DOM 位置定位；阅读视图按 URL、alt 与 DOM 顺序匹配。 */
function locateImageLink(
	deps: ImageMenuActionsDeps,
	content: string,
	rawURL: string,
	image: HTMLImageElement,
): ParsedImageLink | undefined {
	const editorView = EditorView.findFromDOM(image);
	if (editorView) {
		const offset = editorView.posAtDOM(image);
		const link = deps.lockManager.findLinkAtOffset(content, offset);
		if (link?.isEmbedded && link.link === rawURL) return link;
	}

	const matches: ParsedImageLink[] = [];
	let from = 0;
	while (true) {
		const index = content.indexOf(rawURL, from);
		if (index < 0) break;
		const link = deps.lockManager.findLinkAtOffset(content, index);
		if (
			link?.isEmbedded &&
			link.link === rawURL &&
			!matches.some((match) => match.start === link.start)
		) {
			matches.push(link);
		}
		from = index + rawURL.length;
	}
	if (matches.length === 0) return undefined;

	const alt = image.getAttribute("alt") ?? undefined;
	const sameAlt = matches.filter(
		(match) => (match.displayText ?? undefined) === alt,
	);
	const candidates = sameAlt.length > 0 ? sameAlt : matches;
	if (candidates.length === 1) return candidates[0];

	const root =
		image.closest(PREVIEW_IMAGE_VIEW_SELECTOR) ?? image.ownerDocument;
	const sameURLImages = Array.from(root.querySelectorAll("img")).filter(
		(candidate) =>
			candidate.getAttribute("data-original-src") === rawURL ||
			candidate.getAttribute("src") === rawURL,
	);
	const occurrence = sameURLImages.indexOf(image);
	return candidates[occurrence] ?? candidates[0];
}

async function editImageLink(
	deps: ImageMenuActionsDeps,
	rawURL: string,
	image: HTMLImageElement,
	action: "lock" | "unlock",
): Promise<void> {
	const file = deps.getActiveFile();
	if (!file) throw new Error(t("noActiveNote"));
	const content = await deps.readNote(file);
	const link = locateImageLink(deps, content, rawURL, image);
	if (!link) throw new Error(t("imageLinkNotFound"));
	if (action === "lock") {
		await deps.lockManager.lockLink(file, link);
	} else {
		await deps.lockManager.unlockLink(file, link);
	}
}

export default function createImageMenuActions(
	deps: ImageMenuActionsDeps,
): ImageMenuActions {
	return {
		async copyImage(rawURL: string): Promise<void> {
			const result = await deps.resolveURL(rawURL);
			if (!result) throw new Error(t("imageUnavailable"));
			const source = await readDisplayedImageBlob(deps, result);
			const png = await deps.rasterizeToPng(source);
			await deps.writePng(png);
		},
		async lockImage(rawURL, image): Promise<void> {
			await editImageLink(deps, rawURL, image, "lock");
		},
		async unlockImage(rawURL, image): Promise<void> {
			await editImageLink(deps, rawURL, image, "unlock");
		},
		async copySourceLink(sourceURL: string): Promise<void> {
			await deps.copyText(sourceURL);
		},
	};
}
