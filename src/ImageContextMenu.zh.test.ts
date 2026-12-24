// @vitest-environment happy-dom
/* eslint-disable obsidianmd/prefer-active-doc -- 测试注入独立 document */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Menu } from "obsidian";

vi.mock("./utils/getUILanguage", () => ({ default: () => "zh" }));

import ImageContextMenu, { type ImageMenuActions } from "./ImageContextMenu";
import { FakeMenu, FrozenItemsMenu } from "./testSupport/fakeObsidianMenu";

const LOCKED_URL =
	"internal.ipfs-locked:bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku,https://cdn.example.com/a.png";

function setup(menu: FakeMenu = new FakeMenu(), withNativeCopy = true) {
	if (withNativeCopy) {
		menu.addItem((item) =>
			item
				.setTitle("复制图片")
				.setIcon("lucide-copy")
				.setSection("image"),
		);
	}
	const getMenu = vi.fn((_event: MouseEvent) => menu as unknown as Menu);
	const actions: ImageMenuActions = {
		copyImage: vi.fn().mockResolvedValue(undefined),
		lockImage: vi.fn().mockResolvedValue(undefined),
		unlockImage: vi.fn().mockResolvedValue(undefined),
		copySourceLink: vi.fn().mockResolvedValue(undefined),
	};
	const controller = new ImageContextMenu({
		document,
		pluginName: "Content-Addressed Attachments",
		menuForEvent: getMenu,
		getActiveNoteContainer: () => document.body,
		actions,
		onError: vi.fn(),
	});
	controller.start();
	return { controller, getMenu, actions, menu };
}

function dispatchOn(originalSrc: string | undefined, src: string) {
	const img = document.createElement("img");
	img.setAttribute("src", src);
	if (originalSrc) img.setAttribute("data-original-src", originalSrc);
	const view = document.createElement("div");
	view.className = "markdown-source-view";
	view.appendChild(img);
	document.body.appendChild(view);
	const event = new MouseEvent("contextmenu", {
		bubbles: true,
		cancelable: true,
	});
	img.dispatchEvent(event);
	return { img, event };
}

describe("ImageContextMenu（中文界面）", () => {
	beforeEach(() => {
		document.body.replaceChildren();
	});
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it("HTTP 图片显示中文的锁定图片与复制来源链接", () => {
		const { controller, menu, getMenu } = setup();
		const { event } = dispatchOn(
			undefined,
			"https://cdn.example.com/a.png",
		);
		expect(getMenu).toHaveBeenCalledWith(event);
		menu.showAtMouseEvent(event);
		expect(menu.items.map((item) => item.title)).toEqual([
			"复制图片",
			"锁定图片",
			"复制来源链接",
		]);
		controller.dispose();
	});

	it("锁定图片显示中文的复制图片、解锁图片与复制来源链接", () => {
		const { controller, menu } = setup();
		const { event } = dispatchOn(LOCKED_URL, "app://local/a.png");
		menu.showAtMouseEvent(event);
		expect(menu.items.map((item) => item.title)).toEqual([
			"复制图片",
			"解锁图片",
			"复制来源链接",
		]);
		controller.dispose();
	});

	it("原生项移除失败时使用中文回退标题", () => {
		const { controller, menu } = setup(new FrozenItemsMenu());
		const { event } = dispatchOn("ipfs://bafyimage", "app://local/a.png");
		menu.showAtMouseEvent(event);
		expect(menu.items.map((item) => item.title)).toEqual([
			"复制图片",
			"Content-Addressed Attachments：复制图片",
		]);
		controller.dispose();
	});
});
