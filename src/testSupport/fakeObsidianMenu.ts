import { vi } from "vitest";

/** 以最小运行时形状模拟 Obsidian Menu，供图片菜单测试注入。 */
export class FakeMenuItem {
	title = "";
	icon = "";
	section = "";
	callback?: (event: MouseEvent | KeyboardEvent) => unknown;

	setTitle(title: string) {
		this.title = title;
		return this;
	}
	setIcon(icon: string) {
		this.icon = icon;
		return this;
	}
	setSection(section: string) {
		this.section = section;
		return this;
	}
	onClick(callback: (event: MouseEvent | KeyboardEvent) => unknown) {
		this.callback = callback;
		return this;
	}
	get iconEl() {
		const icon = this.icon.startsWith("lucide-")
			? this.icon
			: `lucide-${this.icon}`;
		return {
			querySelector: (selector: string) =>
				selector === `.${icon}` ? {} : null,
		};
	}
}

export class FakeMenu {
	protected storage: FakeMenuItem[] = [];
	get items(): FakeMenuItem[] {
		return this.storage;
	}
	addItem(cb: (item: FakeMenuItem) => unknown) {
		const item = new FakeMenuItem();
		this.storage.push(item);
		cb(item);
		return this;
	}
	showAtMouseEvent = vi.fn((_event: MouseEvent) => this);
}

/** 菜单项数组不可变时，用 splice 移除原生项会像真实异常一样失败。 */
export class FrozenItemsMenu extends FakeMenu {
	override get items(): FakeMenuItem[] {
		return Object.freeze([...this.storage]) as FakeMenuItem[];
	}
}

export function addNativeImageItem(
	menu: FakeMenu,
	title: string,
	icon: string,
): FakeMenuItem {
	let created: FakeMenuItem | undefined;
	menu.addItem((item) => {
		created = item;
		item.setTitle(title).setIcon(icon).setSection("image");
	});
	if (!created) throw new Error("menu item was not created");
	return created;
}
