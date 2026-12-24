import defineLocales from "./defineLocales";

const { t } = defineLocales({
	en: {
		readFailed: "Failed to read image data",
	},
	zh: {
		readFailed: "读取图片数据失败",
	},
});

/** 读取已解析到渲染层的 blob:/data: 资源；不代表可访问任意网络 URL。 */
export default async function fetchResourceBlob(url: string): Promise<Blob> {
	// eslint-disable-next-line no-restricted-globals -- 只读取已解析的 blob:/data: 资源，不发起网络请求
	const response = await fetch(url);
	if (!response.ok) throw new Error(t("readFailed"));
	return await response.blob();
}
