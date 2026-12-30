import { describe, expect, it, vi } from "vitest";
import { CID } from "multiformats/cid";
import { DecryptionFailedError } from "./ResolveURLError";
import { PUBLIC_API_SYMBOL } from "./installPublicApi";
import installPublicApi from "./installPublicApi";

const cid = CID.parse(
	"bafkreiewoknhf25r23eytiq6r3ggtcgjo34smnn2hlfzqwhp5doiw6e4di",
);
const rawURL = "ipfs://" + cid.toString();

type PublicApi = {
	resolveURL: (rawURL: string) => Promise<unknown>;
};

function createApi(resolveURL = vi.fn().mockResolvedValue(undefined)) {
	const target: Record<symbol, unknown> = {};
	const mounted = installPublicApi({ target, resolveURL });
	return {
		target,
		mounted,
		api: target[PUBLIC_API_SYMBOL] as PublicApi,
		resolveURL,
	};
}

describe("installPublicApi", () => {
	it("挂载带 resolveURL 方法的公开对象，卸载后清理槽位", () => {
		const { target, mounted, api } = createApi();
		expect(typeof api?.resolveURL).toBe("function");

		mounted[Symbol.dispose]();
		expect(PUBLIC_API_SYMBOL in target).toBe(false);
	});

	it("成功结果只公开 url 与字符串 cid，不带 path 或内部对象", async () => {
		const { api, mounted, resolveURL } = createApi(
			vi.fn().mockResolvedValue({
				url: "app://local/attachment",
				path: "cas/secret.bin",
				cid,
			}),
		);

		await expect(api.resolveURL(rawURL)).resolves.toEqual({
			url: "app://local/attachment",
			cid: cid.toString(),
		});
		expect(resolveURL).toHaveBeenCalledWith(rawURL);

		mounted[Symbol.dispose]();
	});

	it.each([
		"ipfs://" + cid.toString() + "?format=image%2Fpng",
		"internal.ipfs-locked:" +
			cid.toString() +
			"?source=https%3A%2F%2Fexample.com%2Fphoto.png",
	])("接受受支持的前缀：%s", async (url) => {
		const { api, mounted, resolveURL } = createApi(
			vi.fn().mockResolvedValue({ url: "app://local/attachment", cid }),
		);
		await expect(api.resolveURL(url)).resolves.toEqual({
			url: "app://local/attachment",
			cid: cid.toString(),
		});
		expect(resolveURL).toHaveBeenCalledWith(url);
		mounted[Symbol.dispose]();
	});

	it.each([
		"https://example.com/photo.png",
		"http://example.com/photo.png",
		"note/photo.png",
		"data:image/png;base64,AAAA",
		"file:///C:/photo.png",
		"ftp://example.com/photo.png",
		"",
	])("拒绝不受支持的输入：%s", async (url) => {
		const { api, mounted, resolveURL } = createApi();
		await expect(api.resolveURL(url)).rejects.toBeInstanceOf(Error);
		expect(resolveURL).not.toHaveBeenCalled();
		mounted[Symbol.dispose]();
	});

	it("内容确实缺失时返回 undefined", async () => {
		const { api, mounted } = createApi();
		await expect(api.resolveURL(rawURL)).resolves.toBeUndefined();
		mounted[Symbol.dispose]();
	});

	it("内部解析失败转为普通 Error，不泄漏内部错误类型与 path", async () => {
		const { api, mounted } = createApi(
			vi
				.fn()
				.mockRejectedValue(
					new DecryptionFailedError(
						"cas/secret.bin",
						new Error("bad key"),
					),
				),
		);
		const error = await api.resolveURL(rawURL).catch((err: unknown) => err);
		expect(error).toBeInstanceOf(Error);
		expect(error?.constructor).toBe(Error);
		expect(error).not.toBeInstanceOf(DecryptionFailedError);
		expect(JSON.stringify(error)).not.toContain("cas/secret.bin");
		mounted[Symbol.dispose]();
	});

	it("拒绝 data: 错误占位图，不把它当成成功附件", async () => {
		const { api, mounted } = createApi(
			vi.fn().mockResolvedValue({
				url: "data:image/svg+xml;utf8,%3Csvg%3E",
				cid,
			}),
		);
		await expect(api.resolveURL(rawURL)).rejects.toBeInstanceOf(Error);
		mounted[Symbol.dispose]();
	});

	it("旧实例卸载不删除新实例已挂载的 API，重新启用后得到可用的新挂载", async () => {
		const target: Record<symbol, unknown> = {};
		const oldResolve = vi
			.fn()
			.mockResolvedValue({ url: "app://local/old", cid });
		const old = installPublicApi({ target, resolveURL: oldResolve });
		const oldApi = target[PUBLIC_API_SYMBOL] as PublicApi;

		old[Symbol.dispose]();
		expect(PUBLIC_API_SYMBOL in target).toBe(false);

		const freshResolve = vi
			.fn()
			.mockResolvedValue({ url: "app://local/new", cid });
		const fresh = installPublicApi({ target, resolveURL: freshResolve });
		const freshApi = target[PUBLIC_API_SYMBOL] as PublicApi;
		expect(freshApi).not.toBe(oldApi);
		await expect(freshApi.resolveURL(rawURL)).resolves.toEqual({
			url: "app://local/new",
			cid: cid.toString(),
		});

		// 模拟旧实例延迟卸载：槽位仍指向新实例，不能被清除
		old[Symbol.dispose]();
		expect(target[PUBLIC_API_SYMBOL]).toBe(freshApi);
		await expect(freshApi.resolveURL(rawURL)).resolves.toBeDefined();

		fresh[Symbol.dispose]();
		expect(PUBLIC_API_SYMBOL in target).toBe(false);
	});
});
