// @vitest-environment happy-dom
/* eslint-disable @typescript-eslint/require-await -- 测试替身直接返回已决 Promise */
import { afterEach, describe, expect, it, vi } from "vitest";
import rasterizeImageToPng from "./rasterizeImageToPng";

describe("rasterizeImageToPng", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it("把图片字节解码后绘制到离屏画布并输出 PNG，随后释放位图", async () => {
		const source = new Blob([new Uint8Array([1, 2, 3])]);
		const png = new Blob(["png"], { type: "image/png" });
		const bitmap = { width: 4, height: 3, close: vi.fn() };
		const drawImage = vi.fn();
		const convertToBlob = vi.fn(async () => png);
		const createImageBitmap = vi.fn(async () => bitmap);
		class FakeOffscreenCanvas {
			constructor(
				public width: number,
				public height: number,
			) {}
			getContext(kind: string) {
				return kind === "2d" ? { drawImage } : null;
			}
			convertToBlob = convertToBlob;
		}
		const createCanvas = vi.fn(
			(width: number, height: number) =>
				new FakeOffscreenCanvas(
					width,
					height,
				) as unknown as OffscreenCanvas,
		);

		const result = await rasterizeImageToPng(source, {
			createImageBitmap,
			createCanvas,
		});

		expect(result).toBe(png);
		expect(createImageBitmap).toHaveBeenCalledWith(source);
		expect(createCanvas).toHaveBeenCalledWith(4, 3);
		expect(drawImage).toHaveBeenCalledWith(bitmap, 0, 0);
		expect(convertToBlob).toHaveBeenCalledWith({ type: "image/png" });
		expect(bitmap.close).toHaveBeenCalledTimes(1);
	});
});
