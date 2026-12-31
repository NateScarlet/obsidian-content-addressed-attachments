/* eslint-disable import/no-nodejs-modules -- 测试需解压 tarball 验证产物 */
import { gunzipSync } from "node:zlib";

export interface TarEntry {
	name: string;
	content: string;
}

/** 读取 gzip 压缩的 POSIX ustar 归档条目 */
export function readTarEntries(tarball: Uint8Array): TarEntry[] {
	const tar = gunzipSync(tarball);
	const entries: TarEntry[] = [];
	const nul = String.fromCharCode(0);
	for (let offset = 0; offset + 512 <= tar.length;) {
		const header = tar.subarray(offset, offset + 512);
		if (header.every((b) => b === 0)) break;
		const rawName = Buffer.from(header.subarray(0, 100)).toString("utf8");
		const name = rawName.slice(
			0,
			rawName.indexOf(nul) < 0 ? rawName.length : rawName.indexOf(nul),
		);
		const rawSize = Buffer.from(header.subarray(124, 136)).toString("utf8");
		const sizeText = rawSize
			.slice(
				0,
				rawSize.indexOf(nul) < 0
					? rawSize.length
					: rawSize.indexOf(nul),
			)
			.trim();
		const size = parseInt(sizeText || "0", 8);
		const start = offset + 512;
		entries.push({
			name,
			content: Buffer.from(tar.subarray(start, start + size)).toString(
				"utf8",
			),
		});
		offset = start + Math.ceil(size / 512) * 512;
	}
	return entries;
}
