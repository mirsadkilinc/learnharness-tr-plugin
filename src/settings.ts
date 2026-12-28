export type MatchScope = "strict" | "balanced";

export interface PluginSettings {
	/** Enable DOM-based UI translation */
	ui: boolean;
	/** Inject Turkish teaching instructions into teacher/prober/practice agents */
	teaching: boolean;
	/** Skip user messages, code blocks, LaTeX, inputs and lesson content */
	protectContent: boolean;
	/** Log untranslated UI strings to developer console */
	showUntranslated: boolean;
	/** strict = exact dictionary only, balanced = exact + template rules */
	scope: MatchScope;
}

export const DEFAULT_SETTINGS: PluginSettings = {
	ui: true,
	teaching: true,
	protectContent: true,
	showUntranslated: false,
	scope: "balanced",
};

export function normalizeSettings(input: unknown): PluginSettings {
	if (!input || typeof input !== "object") {
		return { ...DEFAULT_SETTINGS };
	}
	const raw = input as Partial<Record<keyof PluginSettings, unknown>>;
	return {
		ui: typeof raw.ui === "boolean" ? raw.ui : DEFAULT_SETTINGS.ui,
		teaching: typeof raw.teaching === "boolean" ? raw.teaching : DEFAULT_SETTINGS.teaching,
		protectContent:
			typeof raw.protectContent === "boolean" ? raw.protectContent : DEFAULT_SETTINGS.protectContent,
		showUntranslated:
			typeof raw.showUntranslated === "boolean" ? raw.showUntranslated : DEFAULT_SETTINGS.showUntranslated,
		scope: raw.scope === "strict" || raw.scope === "balanced" ? raw.scope : DEFAULT_SETTINGS.scope,
	};
}
