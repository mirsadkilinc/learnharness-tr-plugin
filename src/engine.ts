import { isProtectedElement, isProtectedForAttributes, isProtectedTextNode } from "./protection";

export interface DomTranslatorOptions {
	translate: (text: string) => string | undefined;
	protectContent: boolean;
	onMiss?: (text: string, source: "text" | "attribute", attribute?: string) => void;
	onError?: (error: unknown) => void;
	root?: Node;
}

export interface DomTranslator {
	rescan(): void;
	dispose(): void;
}

const TRANSLATABLE_ATTRS = [
	"placeholder",
	"data-placeholder",
	"aria-placeholder",
	"title",
	"aria-label",
] as const;

export function installDomTranslator(options: DomTranslatorOptions): DomTranslator {
	const rootNode = options.root ?? document.body;
	const originalText = new WeakMap<Text, string>();
	const translatedTextNodes = new Set<Text>();
	const originalAttrs = new WeakMap<Element, Map<string, string>>();
	const translatedElements = new Set<Element>();

	let disposed = false;
	let isApplying = false;

	const processTextNode = (node: Text): void => {
		if (disposed) return;
		if (isProtectedTextNode(node, options.protectContent)) return;

		const current = node.nodeValue ?? "";
		if (!current.trim()) return;

		// If we already translated this node and its text still matches our output, skip.
		const orig = originalText.get(node);
		const sourceText = orig !== undefined && current === options.translate(orig) ? orig : current;

		const next = options.translate(sourceText);
		if (next !== undefined && next !== current) {
			if (!originalText.has(node)) {
				originalText.set(node, current);
				translatedTextNodes.add(node);
			}
			isApplying = true;
			try {
				node.nodeValue = next;
			} finally {
				isApplying = false;
			}
		} else if (next === undefined && orig === undefined) {
			options.onMiss?.(current, "text");
		}
	};

	const processElementAttributes = (el: Element): void => {
		if (disposed) return;
		if (isProtectedForAttributes(el, options.protectContent)) return;

		for (const attr of TRANSLATABLE_ATTRS) {
			const val = el.getAttribute(attr);
			if (!val || !val.trim()) continue;

			const map = originalAttrs.get(el);
			const orig = map?.get(attr);
			const sourceText = orig !== undefined && val === options.translate(orig) ? orig : val;

			const next = options.translate(sourceText);
			if (next !== undefined && next !== val) {
				let attrMap = originalAttrs.get(el);
				if (!attrMap) {
					attrMap = new Map<string, string>();
					originalAttrs.set(el, attrMap);
					translatedElements.add(el);
				}
				if (!attrMap.has(attr)) {
					attrMap.set(attr, val);
				}
				isApplying = true;
				try {
					el.setAttribute(attr, next);
				} finally {
					isApplying = false;
				}
			} else if (next === undefined && orig === undefined) {
				options.onMiss?.(val, "attribute", attr);
			}
		}
	};

	const walk = (node: Node): void => {
		if (disposed) return;
		try {
			if (node.nodeType === 3) {
				processTextNode(node as Text);
				return;
			}
			if (node.nodeType === 1) {
				const el = node as Element;
				processElementAttributes(el);
				if (isProtectedElement(el, options.protectContent)) return;
			}
			const children = node.childNodes;
			for (let i = 0; i < children.length; i += 1) {
				walk(children[i]);
			}
		} catch (error) {
			options.onError?.(error);
		}
	};

	const ObserverCtor =
		(typeof MutationObserver !== "undefined"
			? MutationObserver
			: (rootNode.ownerDocument?.defaultView as unknown as { MutationObserver?: typeof MutationObserver })
					?.MutationObserver) ?? undefined;

	let observer: MutationObserver | undefined;
	if (ObserverCtor && rootNode) {
		observer = new ObserverCtor(mutations => {
			if (disposed || isApplying) return;
			for (const mutation of mutations) {
				if (mutation.type === "characterData" && mutation.target.nodeType === 3) {
					processTextNode(mutation.target as Text);
				} else if (mutation.type === "attributes" && mutation.target.nodeType === 1) {
					processElementAttributes(mutation.target as Element);
				} else if (mutation.type === "childList") {
					mutation.addedNodes.forEach(added => walk(added));
				}
			}
		});
		observer.observe(rootNode, {
			subtree: true,
			childList: true,
			characterData: true,
			attributes: true,
			attributeFilter: [...TRANSLATABLE_ATTRS],
		});
	}

	if (rootNode) {
		walk(rootNode);
	}

	return {
		rescan(): void {
			if (!disposed && rootNode) {
				walk(rootNode);
			}
		},
		dispose(): void {
			if (disposed) return;
			disposed = true;
			observer?.disconnect();
			observer = undefined;

			isApplying = true;
			try {
				for (const node of translatedTextNodes) {
					const orig = originalText.get(node);
					if (orig !== undefined) {
						node.nodeValue = orig;
					}
				}
				translatedTextNodes.clear();

				for (const el of translatedElements) {
					const attrMap = originalAttrs.get(el);
					if (attrMap) {
						for (const [attr, orig] of attrMap.entries()) {
							el.setAttribute(attr, orig);
						}
					}
				}
				translatedElements.clear();
			} finally {
				isApplying = false;
			}
		},
	};
}
