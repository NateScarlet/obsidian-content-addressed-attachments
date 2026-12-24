import type { Menu, MenuItem } from "obsidian";
import defineLocales from "./utils/defineLocales";
import parseIPFSLockedURL from "./utils/parseIPFSLockedURL";
import getNoteImageView from "./utils/getNoteImageView";

const { t } = defineLocales({
	en: {
		copyImage: "Copy image",
		pluginCopyImage: (pluginName: string) => `${pluginName}: Copy image`,
		lockImage: "Lock image",
		unlockImage: "Unlock image",
		copySourceLink: "Copy source link",
	},
	zh: {
		copyImage: "复制图片",
		pluginCopyImage: (pluginName: string) => `${pluginName}：复制图片`,
		lockImage: "锁定图片",
		unlockImage: "解锁图片",
		copySourceLink: "复制来源链接",
	},
});

export interface ImageMenuActions {
	copyImage(rawURL: string): Promise<void>;
	lockImage(rawURL: string, image: HTMLImageElement): Promise<void>;
	unlockImage(rawURL: string, image: HTMLImageElement): Promise<void>;
	copySourceLink(sourceURL: string): Promise<void>;
}

export interface ImageContextMenuDeps {
	/** 注入的目标文档，以支持独立窗口 */
	// eslint-disable-next-line obsidianmd/prefer-active-doc -- 注入的观察目标，刻意不使用全局 activeDocument
	document: Document;
	pluginName: string;
	menuForEvent(event: MouseEvent): Menu;
	/** 当前活动笔记视图的容器；嵌入笔记、悬停预览等不属于它，不能改写其所属笔记 */
	getActiveNoteContainer(): Element | null;
	actions: ImageMenuActions;
	onError(error: unknown): void;
}

type RemoteImageLink =
	| { kind: "http"; rawURL: string }
	| { kind: "ipfs"; rawURL: string }
	| { kind: "locked"; rawURL: string; sourceURL: string };

/** 运行时菜单项中读取原生项识别所需的非公开字段。 */
interface RuntimeMenuItem extends MenuItem {
	section?: string;
	iconEl?: { querySelector(selector: string): unknown } | null;
}

interface RuntimeMenu extends Menu {
	items?: RuntimeMenuItem[];
}

function classifyImageURL(rawURL: string): RemoteImageLink | undefined {
	if (rawURL.startsWith("http://") || rawURL.startsWith("https://")) {
		return { kind: "http", rawURL };
	}
	if (rawURL.startsWith("ipfs://")) {
		return { kind: "ipfs", rawURL };
	}
	if (rawURL.startsWith("internal.ipfs-locked:")) {
		const locked = parseIPFSLockedURL(rawURL);
		if (!locked) return undefined;
		return { kind: "locked", rawURL, sourceURL: locked.rawSourceURL };
	}
	return undefined;
}

/** 读取图片元素上由插件补丁或原生渲染保留的原始远程链接；本地图片返回 undefined。 */
function imageRemoteURL(image: HTMLImageElement): string | undefined {
	const original = image.getAttribute("data-original-src");
	if (original && classifyImageURL(original)) {
		return original;
	}
	const src = image.getAttribute("src");
	return src && classifyImageURL(src) ? src : undefined;
}

/** 原生图片菜单的复制项：位于 image 分组且使用复制图标，不依赖界面语言标题。 */
function isNativeCopyImageItem(item: RuntimeMenuItem): boolean {
	return (
		item.section === "image" &&
		Boolean(item.iconEl?.querySelector(".lucide-copy"))
	);
}

/**
 * 尝试确保原生复制图片项已从菜单实例移除。
 * 返回 true 表示菜单中没有原生复制项残留；false 表示存在但无法确认或移除，调用方需改名避让。
 */
function ensureNativeCopyImageItemRemoved(menu: RuntimeMenu): boolean {
	const items = menu.items;
	if (!Array.isArray(items)) return false;
	const index = items.findIndex(isNativeCopyImageItem);
	if (index < 0) {
		// 阅读视图的菜单原本就没有原生项；出现其他 image 项却找不到复制项，说明结构变化，按失败处理
		return !items.some((item) => item.section === "image");
	}
	try {
		items.splice(index, 1);
	} catch {
		// 原生菜单项结构非公开：数组不可写即移除失败，由调用方用带插件名的标题避让
		return false;
	}
	return true;
}

/** 图片右键菜单增强：同一右键事件取得原生菜单实例后，在真正显示前补入插件项。 */
export default class ImageContextMenu implements Disposable {
	private readonly stack = new DisposableStack();

	constructor(private readonly deps: ImageContextMenuDeps) {}

	start(): void {
		const listener = (event: MouseEvent) => this.handle(event);
		this.deps.document.addEventListener("contextmenu", listener, true);
		this.stack.defer(() =>
			this.deps.document.removeEventListener(
				"contextmenu",
				listener,
				true,
			),
		);
	}

	dispose(): void {
		this.stack.dispose();
	}

	[Symbol.dispose](): void {
		this.dispose();
	}

	private handle(event: MouseEvent): void {
		const target = event.target as Element | null;
		if (typeof target?.closest !== "function") return;
		const image = target.closest("img");
		if (!(image instanceof HTMLImageElement)) return;
		const view = getNoteImageView(image);
		if (!view) return;
		const activeNoteContainer = this.deps.getActiveNoteContainer();
		if (
			!activeNoteContainer?.contains(image) ||
			image.closest(".markdown-embed")
		) {
			return;
		}
		const rawURL = imageRemoteURL(image);
		if (!rawURL) return;
		const link = classifyImageURL(rawURL);
		if (!link) return;

		const menu = this.deps.menuForEvent(event) as RuntimeMenu;
		const show = menu.showAtMouseEvent.bind(menu);
		menu.showAtMouseEvent = (menuEvent: MouseEvent) => {
			this.populate(menu, link, image);
			return show(menuEvent);
		};
	}

	private populate(
		menu: RuntimeMenu,
		link: RemoteImageLink,
		image: HTMLImageElement,
	): void {
		switch (link.kind) {
			case "http":
				this.addItem(menu, t("lockImage"), "lock", () =>
					this.deps.actions.lockImage(link.rawURL, image),
				);
				this.addItem(menu, t("copySourceLink"), "link", () =>
					this.deps.actions.copySourceLink(link.rawURL),
				);
				return;
			case "ipfs":
				this.addCopyImageItem(menu, link.rawURL);
				return;
			case "locked":
				this.addCopyImageItem(menu, link.rawURL);
				this.addItem(menu, t("unlockImage"), "lock-open", () =>
					this.deps.actions.unlockImage(link.rawURL, image),
				);
				this.addItem(menu, t("copySourceLink"), "link", () =>
					this.deps.actions.copySourceLink(link.sourceURL),
				);
				return;
		}
	}

	private addCopyImageItem(menu: RuntimeMenu, rawURL: string): void {
		const title = ensureNativeCopyImageItemRemoved(menu)
			? t("copyImage")
			: t("pluginCopyImage")(this.deps.pluginName);
		this.addItem(menu, title, "copy", () =>
			this.deps.actions.copyImage(rawURL),
		);
	}

	private addItem(
		menu: Menu,
		title: string,
		icon: string,
		action: () => Promise<void>,
	): void {
		menu.addItem((item) => {
			item.setTitle(title)
				.setIcon(icon)
				.onClick(() => {
					void action().catch((error) => this.deps.onError(error));
				});
		});
	}
}
