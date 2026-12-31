/** 写入定长八进制字段（POSIX ustar） */
export function writeOctal(header, offset, length, value) {
	header.write(
		value.toString(8).padStart(length - 1, "0") + String.fromCharCode(0),
		offset,
		length,
		"ascii",
	);
}

/** 生成 POSIX ustar 归档，避免依赖外部 tar/pack 进程 */
export function createTar(entries) {
	const blocks = [];
	for (const { name, content } of entries) {
		const bytes = Buffer.from(content, "utf8");
		const header = Buffer.alloc(512);
		Buffer.from(name, "utf8").copy(header, 0, 0, 100);
		writeOctal(header, 100, 8, 0o644);
		writeOctal(header, 108, 8, 0);
		writeOctal(header, 116, 8, 0);
		writeOctal(header, 124, 12, bytes.length);
		writeOctal(header, 136, 12, 0);
		header.write("0", 156, 1, "ascii");
		header.write("ustar" + String.fromCharCode(0), 257, 6, "ascii");
		header.write("00", 263, 2, "ascii");
		header.fill(0x20, 148, 156);
		let checksum = 0;
		for (const byte of header) checksum += byte;
		writeOctal(header, 148, 8, checksum);
		blocks.push(header, bytes);
		const padding = (512 - (bytes.length % 512)) % 512;
		if (padding > 0) blocks.push(Buffer.alloc(padding));
	}
	blocks.push(Buffer.alloc(1024));
	return Buffer.concat(blocks);
}
