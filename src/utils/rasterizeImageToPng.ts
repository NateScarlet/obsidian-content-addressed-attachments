import defineLocales from "./defineLocales";

const { t } = defineLocales({
	en: {
		canvasUnavailable: "Could not create a canvas to copy this image",
	},
	zh: {
		canvasUnavailable: "无法创建用于复制图片的画布",
	},
});

export interface ImageRasterizerDeps {
	createImageBitmap(blob: Blob): Promise<ImageBitmap>;
	createCanvas(width: number, height: number): OffscreenCanvas;
}

/** 把已解析图片文件解码为可见位图并统一编码为 PNG，供剪贴板写入。 */
export default async function rasterizeImageToPng(
	blob: Blob,
	deps: ImageRasterizerDeps,
): Promise<Blob> {
	const bitmap = await deps.createImageBitmap(blob);
	try {
		const canvas = deps.createCanvas(bitmap.width, bitmap.height);
		const context = canvas.getContext("2d");
		if (!context) throw new Error(t("canvasUnavailable"));
		context.drawImage(bitmap, 0, 0);
		return await canvas.convertToBlob({ type: "image/png" });
	} finally {
		bitmap.close();
	}
}
