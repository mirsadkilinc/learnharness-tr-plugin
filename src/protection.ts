/**
 * Content protection rules: prevents the DOM translator from altering
 * learner messages, AI lesson output, code blocks, LaTeX formulas, PDFs, or inputs.
 */

const SKIP_TAG_NAMES = new Set([
	"SCRIPT",
	"STYLE",
	"NOSCRIPT",
	"CODE",
	"PRE",
	"KBD",
	"SAMP",
	"VAR",
	"TEXTAREA",
	"SVG",
	"MATH",
	"IFRAME",
	"CANVAS",
]);

const PROTECTED_SELECTORS = [
	"[data-lh-tr-ignore]",
	"[contenteditable='true']",
	"[contenteditable='']",
	".katex",
	".katex-display",
	".cm-editor",
	".monaco-editor",
	".prose",
	".markdown-body",
	"[data-message-role]",
	"[data-role='user']",
	"[data-role='assistant']",
	"[data-pdf-viewer]",
	".react-pdf__Page__textContent",
	".textLayer",
].join(",");

export function isProtectedElement(el: Element | null, protectContent: boolean): boolean {
	if (!el) return true;
	if (SKIP_TAG_NAMES.has(el.tagName)) return true;
	if (el.hasAttribute("data-lh-tr-ignore")) return true;
	if (!protectContent) return false;

	if (typeof el.closest === "function") {
		if (el.closest(PROTECTED_SELECTORS)) {
			return true;
		}
	}
	return false;
}

export function isProtectedForAttributes(el: Element | null, protectContent: boolean): boolean {
	if (!el) return true;
	if (el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.tagName === "NOSCRIPT") return true;
	if (el.hasAttribute("data-lh-tr-ignore")) return true;
	if (!protectContent) return false;
	// Allow translating placeholder/title/aria-label on inputs, textareas, and contenteditable textboxes
	if (
		el.tagName === "INPUT" ||
		el.tagName === "TEXTAREA" ||
		el.hasAttribute("data-placeholder") ||
		el.getAttribute("role") === "textbox"
	) {
		if (typeof el.closest === "function" && el.closest("[data-lh-tr-ignore],.cm-editor,.monaco-editor")) {
			return true;
		}
		return false;
	}
	return isProtectedElement(el, protectContent);
}

export function isProtectedTextNode(node: Text, protectContent: boolean): boolean {
	const parent = node.parentElement;
	if (!parent) return true;
	return isProtectedElement(parent, protectContent);
}
