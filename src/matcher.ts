import type { MatchScope } from "./settings";
import type { TemplateRule } from "./templates";

export interface Translator {
	readonly size: number;
	readonly ruleCount: number;
	translate(raw: string, options?: { scope?: MatchScope }): string | undefined;
}

function normalizeWhitespace(text: string): string {
	return text.replace(/\u2026/g, "...").replace(/\s+/g, " ").trim();
}

export function createTranslator(
	dictionary: Record<string, string>,
	rules: TemplateRule[],
): Translator {
	const exactMap = new Map<string, string>();
	for (const [key, value] of Object.entries(dictionary)) {
		const normalized = normalizeWhitespace(key);
		if (normalized && value) {
			exactMap.set(normalized, value);
		}
	}

	return {
		size: exactMap.size,
		ruleCount: rules.length,
		translate(raw: string, options?: { scope?: MatchScope }): string | undefined {
			if (raw.length > 400) return undefined;
			const scope = options?.scope ?? "balanced";
			const trimmed = normalizeWhitespace(raw);
			if (!trimmed) return undefined;

			// Preserve leading/trailing whitespace around inline UI nodes
			const leading = raw.match(/^\s*/)?.[0] ?? "";
			const trailing = raw.match(/\s*$/)?.[0] ?? "";

			const exact = exactMap.get(trimmed);
			if (exact !== undefined) {
				return `${leading}${exact}${trailing}`;
			}

			if (scope === "strict") {
				return undefined;
			}

			for (const rule of rules) {
				if (rule.pattern.test(trimmed)) {
					const replaced =
						typeof rule.replace === "string"
							? trimmed.replace(rule.pattern, rule.replace)
							: trimmed.replace(rule.pattern, rule.replace);
					if (replaced !== trimmed) {
						return `${leading}${replaced}${trailing}`;
					}
				}
			}

			return undefined;
		},
	};
}
