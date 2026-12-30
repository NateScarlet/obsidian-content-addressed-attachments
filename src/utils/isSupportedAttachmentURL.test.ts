import { describe, expect, it } from "vitest";
import isSupportedAttachmentURL from "./isSupportedAttachmentURL";

describe("isSupportedAttachmentURL", () => {
	it.each([
		"ipfs://bafkreiewoknhf25r23eytiq6r3ggtcgjo34smnn2hlfzqwhp5doiw6e4di",
		"ipfs://cid?filename=photo.png&format=image%2Fpng",
		"internal.ipfs-locked:bafk...",
	])("接受受支持的前缀：%s", (url) => {
		expect(isSupportedAttachmentURL(url)).toBe(true);
	});

	it.each([
		"https://example.com/photo.png",
		"http://example.com/photo.png",
		"note/photo.png",
		"data:image/png;base64,AAAA",
		"file:///C:/photo.png",
		"ftp://example.com/photo.png",
		"",
	])("拒绝不受支持的输入：%s", (url) => {
		expect(isSupportedAttachmentURL(url)).toBe(false);
	});
});
