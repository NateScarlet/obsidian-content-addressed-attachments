// @vitest-environment happy-dom
// 测试注入独立 document，不访问 Obsidian 全局 activeDocument
/* eslint-disable obsidianmd/prefer-active-doc */
/* eslint-disable @typescript-eslint/unbound-method, @typescript-eslint/require-await -- vitest mock 方法按值读取，不依赖 this；测试替身直接返回已决 Promise */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Menu } from "obsidian";
import ImageContextMenu, { type ImageMenuActions } from "./ImageContextMenu";
import { FakeMenu, FrozenItemsMenu } from "./testSupport/fakeObsidianMenu";

interface TestHarness {
	document: Document;
	controller: ImageContextMenu;
	getMenu: ReturnType<typeof vi.fn>;
	actions: ImageMenuActions;
	onError: ReturnType<typeof vi.fn>;
	menu: FakeMenu;
}

function createHarness(
	nativeItems?: (menu: FakeMenu) => void,
	menu: FakeMenu = new FakeMenu(),
	activeContainer: Element = document.body,
): TestHarness {
	nativeItems?.(menu);
	const getMenu = vi.fn((_event: MouseEvent) => menu as unknown as Menu);
	const actions: ImageMenuActions = {
		copyImage: vi.fn().mockResolvedValue(undefined),
		lockImage: vi.fn().mockResolvedValue(undefined),
		unlockImage: vi.fn().mockResolvedValue(undefined),
		copySourceLink: vi.fn().mockResolvedValue(undefined),
	};
	const onError = vi.fn();
	const controller = new ImageContextMenu({
		document,
		pluginName: "Content-Addressed Attachments",
		menuForEvent: getMenu,
		getActiveNoteContainer: () => activeContainer,
		actions,
		onError,
	});
	return { document, controller, getMenu, actions, onError, menu };
}

function remoteImage(src: string, originalSrc?: string): HTMLImageElement {
	const img = document.createElement("img");
	if (originalSrc !== undefined) {
		img.setAttribute("src", src);
		img.setAttribute("data-original-src", originalSrc);
	} else {
		img.setAttribute("src", src);
	}
	const view = document.createElement("div");
	view.className = "markdown-source-view";
	view.appendChild(img);
	document.body.appendChild(view);
	return img;
}

function dispatchContextMenu(img: HTMLElement): MouseEvent {
	const event = new MouseEvent("contextmenu", {
		bubbles: true,
		cancelable: true,
	});
	img.dispatchEvent(event);
	return event;
}

describe("ImageContextMenu", () => {
	beforeEach(() => {
		document.body.replaceChildren();
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it("HTTP(S) 图片保留原生复制图片，并添加锁定图片与复制来源链接", async () => {
		const harness = createHarness((menu) => {
			menu.addItem((item) =>
				item
					.setTitle("Copy image")
					.setIcon("lucide-copy")
					.setSection("image"),
			);
		});
		const img = remoteImage("https://cdn.example.com/a.png");
		harness.controller.start();

		const event = dispatchContextMenu(img);
		expect(harness.getMenu).toHaveBeenCalledWith(event);
		harness.menu.showAtMouseEvent(event);

		expect(harness.menu.items.map((item) => item.title)).toEqual([
			"Copy image",
			"Lock image",
			"Copy source link",
		]);
		const lock = harness.menu.items.find(
			(item) => item.title === "Lock image",
		);
		lock?.callback?.(new MouseEvent("click"));
		await vi.waitFor(() =>
			expect(harness.actions.lockImage).toHaveBeenCalledWith(
				"https://cdn.example.com/a.png",
				img,
			),
		);
		const copySource = harness.menu.items.find(
			(item) => item.title === "Copy source link",
		);
		copySource?.callback?.(new MouseEvent("click"));
		await vi.waitFor(() =>
			expect(harness.actions.copySourceLink).toHaveBeenCalledWith(
				"https://cdn.example.com/a.png",
			),
		);
		expect(harness.actions.copyImage).not.toHaveBeenCalled();
		harness.controller.dispose();
	});

	it("阅读视图的 HTTP 图片不添加插件复制图片，只提供锁定与复制来源链接", () => {
		const harness = createHarness();
		const preview = document.createElement("div");
		preview.className = "markdown-preview-view";
		document.body.appendChild(preview);
		const img = document.createElement("img");
		const rawURL = "https://cdn.example.com/a.png";
		img.setAttribute("src", rawURL);
		preview.appendChild(img);
		harness.controller.start();

		const event = dispatchContextMenu(img);
		harness.menu.showAtMouseEvent(event);

		expect(harness.menu.items.map((item) => item.title)).toEqual([
			"Lock image",
			"Copy source link",
		]);
		harness.controller.dispose();
	});

	it("阅读视图的锁定图片提供复制图片、解锁图片与复制来源链接", async () => {
		const harness = createHarness();
		const preview = document.createElement("div");
		preview.className = "markdown-preview-view";
		document.body.appendChild(preview);
		const rawURL =
			"internal.ipfs-locked:bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku,https://cdn.example.com/a.png";
		const img = document.createElement("img");
		img.setAttribute("src", "app://local/a.png");
		img.setAttribute("data-original-src", rawURL);
		preview.appendChild(img);
		harness.controller.start();

		const event = dispatchContextMenu(img);
		harness.menu.showAtMouseEvent(event);

		expect(harness.menu.items.map((item) => item.title)).toEqual([
			"Copy image",
			"Unlock image",
			"Copy source link",
		]);
		const click = (title: string) => {
			harness.menu.items
				.find((item) => item.title === title)
				?.callback?.(new MouseEvent("click"));
		};
		click("Copy image");
		await vi.waitFor(() =>
			expect(harness.actions.copyImage).toHaveBeenCalledWith(rawURL),
		);
		click("Unlock image");
		await vi.waitFor(() =>
			expect(harness.actions.unlockImage).toHaveBeenCalledWith(
				rawURL,
				img,
			),
		);
		click("Copy source link");
		await vi.waitFor(() =>
			expect(harness.actions.copySourceLink).toHaveBeenCalledWith(
				"https://cdn.example.com/a.png",
			),
		);
		expect(harness.actions.lockImage).not.toHaveBeenCalled();
		harness.controller.dispose();
	});

	it("ipfs 图片在实时预览中移除原生复制项，只留下插件提供的复制图片", async () => {
		const harness = createHarness((menu) => {
			menu.addItem((item) =>
				item
					.setTitle("Copy image")
					.setIcon("lucide-copy")
					.setSection("image"),
			);
			menu.addItem((item) =>
				item
					.setTitle("Remove image")
					.setIcon("lucide-image-minus")
					.setSection("image"),
			);
			menu.addItem((item) =>
				item
					.setTitle("Reset size")
					.setIcon("lucide-rotate-ccw")
					.setSection("image"),
			);
		});
		const nativeCopy = harness.menu.items[0];
		const img = remoteImage("app://local/a.png", "ipfs://bafyimage");
		harness.controller.start();

		const event = dispatchContextMenu(img);
		harness.menu.showAtMouseEvent(event);

		expect(harness.menu.items).not.toContain(nativeCopy);
		expect(harness.menu.items.map((item) => item.title)).toEqual([
			"Remove image",
			"Reset size",
			"Copy image",
		]);
		const copies = harness.menu.items.filter(
			(item) => item.title === "Copy image",
		);
		expect(copies).toHaveLength(1);
		copies[0].callback?.(new MouseEvent("click"));
		await vi.waitFor(() =>
			expect(harness.actions.copyImage).toHaveBeenCalledWith(
				"ipfs://bafyimage",
			),
		);
		expect(harness.actions.lockImage).not.toHaveBeenCalled();
		expect(harness.actions.unlockImage).not.toHaveBeenCalled();
		expect(harness.actions.copySourceLink).not.toHaveBeenCalled();
		harness.controller.dispose();
	});

	it("锁定图片在实时预览中提供复制图片、解锁图片与复制来源链接", async () => {
		const harness = createHarness((menu) => {
			menu.addItem((item) =>
				item
					.setTitle("Copy image")
					.setIcon("lucide-copy")
					.setSection("image"),
			);
			menu.addItem((item) =>
				item
					.setTitle("Remove image")
					.setIcon("lucide-image-minus")
					.setSection("image"),
			);
		});
		const rawURL =
			"internal.ipfs-locked:bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku,https://cdn.example.com/a.png?x=1,2";
		const img = remoteImage("app://local/a.png", rawURL);
		harness.controller.start();

		const event = dispatchContextMenu(img);
		harness.menu.showAtMouseEvent(event);

		expect(harness.menu.items.map((item) => item.title)).toEqual([
			"Remove image",
			"Copy image",
			"Unlock image",
			"Copy source link",
		]);
		const click = async (title: string) => {
			const item = harness.menu.items.find(
				(candidate) => candidate.title === title,
			);
			item?.callback?.(new MouseEvent("click"));
		};
		await click("Copy image");
		await vi.waitFor(() =>
			expect(harness.actions.copyImage).toHaveBeenCalledWith(rawURL),
		);
		await click("Unlock image");
		await vi.waitFor(() =>
			expect(harness.actions.unlockImage).toHaveBeenCalledWith(
				rawURL,
				img,
			),
		);
		await click("Copy source link");
		await vi.waitFor(() =>
			expect(harness.actions.copySourceLink).toHaveBeenCalledWith(
				"https://cdn.example.com/a.png?x=1,2",
			),
		);
		expect(harness.actions.lockImage).not.toHaveBeenCalled();
		harness.controller.dispose();
	});

	it("原生项移除失败时保留原生项并改用带插件名的复制图片标题", async () => {
		const harness = createHarness((menu) => {
			menu.addItem((item) =>
				item
					.setTitle("Copy image")
					.setIcon("lucide-copy")
					.setSection("image"),
			);
		}, new FrozenItemsMenu());
		const img = remoteImage("app://local/a.png", "ipfs://bafyimage");
		harness.controller.start();

		const event = dispatchContextMenu(img);
		harness.menu.showAtMouseEvent(event);

		expect(harness.menu.items.map((item) => item.title)).toEqual([
			"Copy image",
			"Content-Addressed Attachments: Copy image",
		]);
		harness.controller.dispose();
	});

	it("阅读视图没有原生图片菜单时直接使用插件自己的复制图片标题", async () => {
		const harness = createHarness();
		const preview = document.createElement("div");
		preview.className = "markdown-preview-view";
		document.body.appendChild(preview);
		const img = document.createElement("img");
		img.setAttribute("src", "app://local/a.png");
		img.setAttribute("data-original-src", "ipfs://bafyimage");
		preview.appendChild(img);
		harness.controller.start();

		const event = dispatchContextMenu(img);
		harness.menu.showAtMouseEvent(event);

		expect(harness.menu.items.map((item) => item.title)).toEqual([
			"Copy image",
		]);
		harness.controller.dispose();
	});

	it("本地附件图片与无法解析的链接不弹出插件菜单", async () => {
		const harness = createHarness();
		harness.controller.start();
		const local = remoteImage("app://local/a.png");
		const invalid = remoteImage(
			"app://local/b.png",
			"internal.ipfs-locked:broken",
		);

		dispatchContextMenu(local);
		dispatchContextMenu(invalid);

		expect(harness.getMenu).not.toHaveBeenCalled();
		harness.controller.dispose();
	});

	it("嵌入笔记与活动笔记容器之外的图片不弹出插件菜单", () => {
		const outside = createHarness(
			undefined,
			new FakeMenu(),
			document.createElement("div"),
		);
		outside.controller.start();
		dispatchContextMenu(remoteImage("https://cdn.example.com/outside.png"));
		expect(outside.getMenu).not.toHaveBeenCalled();
		outside.controller.dispose();

		const embedded = createHarness();
		const preview = document.createElement("div");
		preview.className = "markdown-preview-view";
		const embed = document.createElement("div");
		embed.className = "markdown-embed";
		const img = document.createElement("img");
		img.setAttribute("src", "https://cdn.example.com/embedded.png");
		embed.appendChild(img);
		preview.appendChild(embed);
		document.body.appendChild(preview);
		embedded.controller.start();
		dispatchContextMenu(img);
		expect(embedded.getMenu).not.toHaveBeenCalled();
		embedded.controller.dispose();
	});

	it("动作失败交给错误处理回调，不静默成功", async () => {
		const harness = createHarness();
		const failure = new Error("copy failed");
		vi.mocked(harness.actions.copyImage).mockRejectedValue(failure);
		const img = remoteImage("app://local/a.png", "ipfs://bafyimage");
		harness.controller.start();

		const event = dispatchContextMenu(img);
		harness.menu.showAtMouseEvent(event);
		harness.menu.items[0].callback?.(new MouseEvent("click"));

		await vi.waitFor(() =>
			expect(harness.onError).toHaveBeenCalledWith(failure),
		);
		harness.controller.dispose();
	});
});
