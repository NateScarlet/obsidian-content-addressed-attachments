// @vitest-environment happy-dom
/* eslint-disable obsidianmd/prefer-active-doc -- 测试注入独立 document */
/* eslint-disable @typescript-eslint/unbound-method, @typescript-eslint/require-await -- vitest mock 方法按值读取，不依赖 this；测试替身直接返回已决 Promise */
import { afterEach, describe, expect, it, vi } from "vitest";
import { TFile, type App } from "obsidian";
import { LockManager } from "../LockManager";
import createImageMenuActions, {
	type ImageMenuActionsDeps,
} from "./createImageMenuActions";

vi.mock("../ui/LockProgressModal", () => ({
	LockProgressModal: class {
		open() {}
		close() {}
		updateProgress() {}
		showCancelled() {}
		showError() {}
	},
}));

async function blobBytes(blob: Blob): Promise<number[]> {
	return [...new Uint8Array(await blob.arrayBuffer())];
}

function createDeps(overrides: Partial<ImageMenuActionsDeps> = {}) {
	const file = new TFile();
	file.path = "note.md";
	const lockManager = new LockManager({
		app: {} as App,
		cas: {} as never,
		getSettings: () => ({}) as never,
		readSecret: () => undefined,
	});
	const lockLink = vi.spyOn(lockManager, "lockLink").mockResolvedValue();
	const unlockLink = vi.spyOn(lockManager, "unlockLink").mockResolvedValue();
	const getActiveFile = vi.fn(() => file);
	const readNote = vi.fn(async () => "");
	const readBinary = vi.fn(async () => new ArrayBuffer(0));
	const fetchResourceBlob = vi.fn(
		async () => new Blob([new Uint8Array([9, 8, 7])]),
	);
	const png = new Blob(["png"], { type: "image/png" });
	const deps: ImageMenuActionsDeps = {
		getActiveFile,
		readNote,
		readBinary,
		fetchResourceBlob,
		lockManager,
		resolveURL: vi.fn(),
		rasterizeToPng: vi.fn(async () => png),
		writePng: vi.fn(async () => undefined),
		copyText: vi.fn(async () => undefined),
		...overrides,
	};
	return {
		file,
		lockManager,
		lockLink,
		unlockLink,
		getActiveFile,
		readNote,
		readBinary,
		fetchResourceBlob,
		png,
		deps,
	};
}

function imageElement(alt = "cover"): HTMLImageElement {
	const img = document.createElement("img");
	img.setAttribute("alt", alt);
	document.body.appendChild(img);
	return img;
}

describe("createImageMenuActions", () => {
	afterEach(() => {
		vi.restoreAllMocks();
		document.body.replaceChildren();
	});

	it("复制图片读取解析后的本地图片字节并写入 PNG 位图", async () => {
		const { png, readBinary, deps } = createDeps();
		vi.mocked(deps.resolveURL).mockResolvedValue({
			url: "app://local/a.png",
			path: "dir/a.png",
			cid: {} as never,
		});
		readBinary.mockResolvedValue(new Uint8Array([1, 2, 3]).buffer);
		const actions = createImageMenuActions(deps);

		await actions.copyImage("ipfs://bafyimage");

		expect(deps.resolveURL).toHaveBeenCalledWith("ipfs://bafyimage");
		expect(readBinary).toHaveBeenCalledWith("dir/a.png");
		const source = vi.mocked(deps.rasterizeToPng).mock.calls[0][0];
		expect(await blobBytes(source)).toEqual([1, 2, 3]);
		expect(deps.writePng).toHaveBeenCalledWith(png);
	});

	it("已解密的 blob 图片复制可见明文，而不是读取加密文件路径", async () => {
		const { png, readBinary, fetchResourceBlob, deps } = createDeps();
		vi.mocked(deps.resolveURL).mockResolvedValue({
			url: "blob:decrypted-image",
			path: "dir/encrypted.enc",
			cid: {} as never,
		});
		const actions = createImageMenuActions(deps);

		await actions.copyImage(
			"internal.ipfs-locked:bafy,https://example.com/a.png",
		);

		expect(fetchResourceBlob).toHaveBeenCalledWith("blob:decrypted-image");
		expect(readBinary).not.toHaveBeenCalled();
		const source = vi.mocked(deps.rasterizeToPng).mock.calls[0][0];
		expect(await blobBytes(source)).toEqual([9, 8, 7]);
		expect(deps.writePng).toHaveBeenCalledWith(png);
	});

	it("解析不到图片时报错且不写剪贴板", async () => {
		const { deps } = createDeps();
		vi.mocked(deps.resolveURL).mockResolvedValue(undefined);
		const actions = createImageMenuActions(deps);

		await expect(actions.copyImage("ipfs://missing")).rejects.toThrow(
			"Image is not available to copy",
		);
		expect(deps.writePng).not.toHaveBeenCalled();
	});

	it("锁定图片定位当前笔记的 Markdown 图片链接并调用锁定", async () => {
		const url = "https://cdn.example.com/a.png";
		const { file, lockLink, readNote, deps } = createDeps();
		const content = `before ![cover](${url} "title") after`;
		readNote.mockResolvedValue(content);
		const actions = createImageMenuActions(deps);

		await actions.lockImage(url, imageElement("cover"));

		expect(lockLink).toHaveBeenCalledWith(
			file,
			expect.objectContaining({
				link: url,
				displayText: "cover",
				title: "title",
				isEmbedded: true,
			}),
		);
		const parsed = lockLink.mock.calls[0][1];
		expect(content.slice(parsed.start, parsed.end)).toBe(
			`![cover](${url} "title")`,
		);
	});

	it("同名 URL 的多个图片按 alt 选中对应的那一条", async () => {
		const url = "https://cdn.example.com/a.png";
		const { lockLink, readNote, deps } = createDeps();
		const content = `![first](${url}) middle ![second](${url})`;
		readNote.mockResolvedValue(content);
		const actions = createImageMenuActions(deps);

		await actions.lockImage(url, imageElement("second"));

		const parsed = lockLink.mock.calls[0][1];
		expect(parsed.displayText).toBe("second");
		expect(parsed.start).toBeGreaterThan(content.indexOf("middle"));
	});

	it("解锁图片调用现有解锁逻辑", async () => {
		const url =
			"internal.ipfs-locked:bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku,https://cdn.example.com/a.png";
		const { file, unlockLink, readNote, deps } = createDeps();
		readNote.mockResolvedValue(`![cover](${url})`);
		const actions = createImageMenuActions(deps);

		await actions.unlockImage(url, imageElement());

		expect(unlockLink).toHaveBeenCalledWith(
			file,
			expect.objectContaining({ link: url, isEmbedded: true }),
		);
	});

	it("复制来源链接把原样文本写入剪贴板", async () => {
		const { deps } = createDeps();
		const actions = createImageMenuActions(deps);

		await actions.copySourceLink("https://cdn.example.com/a.png?x=1,2");

		expect(deps.copyText).toHaveBeenCalledWith(
			"https://cdn.example.com/a.png?x=1,2",
		);
	});
});
