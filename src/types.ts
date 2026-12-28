/**
 * Minimal ambient type definitions for LearnHarness Plugin API v1.
 * Keeps the plugin self-contained without needing a local checkout of LearnHarness.
 */

export type AgentRole = "teacher" | "prober" | "practice";

export interface PluginBackendContext {
	readonly dataDirectory: string;
	readonly signal: AbortSignal;
	registerInstructions(options: { agents: AgentRole[]; text: string }): () => void;
	handle<TInput = unknown, TOutput = unknown>(
		method: string,
		handler: (input: TInput) => TOutput | Promise<TOutput>,
	): () => void;
}

export interface PluginToggleRow {
	key: string;
	type: "toggle";
	label: string;
	description?: string;
	value: boolean;
	onChange: (value: boolean) => void | Promise<void>;
}

export interface PluginDropdownRow {
	key: string;
	type: "dropdown";
	label: string;
	description?: string;
	options: Array<{ value: string; label: string }>;
	value: string;
	onChange: (value: string) => void | Promise<void>;
}

export type PluginSettingsRow = PluginToggleRow | PluginDropdownRow;

export interface PluginSettingsSchema {
	rows: PluginSettingsRow[];
}

export interface PluginWidgetHandle<T> {
	update(next: T): void;
	dispose(): void;
}

export interface PluginDisposable {
	dispose(): void;
}

export interface PluginFrontendContext {
	readonly app: {
		pathname(): string;
	};
	readonly ui: {
		mountButton(
			container: HTMLElement,
			props: { label: string; onClick: () => void },
			options?: { signal?: AbortSignal },
		): PluginDisposable;
	};
	call<TOutput = unknown, TInput = unknown>(method: string, input?: TInput): Promise<TOutput>;
	registerSettings(schema: PluginSettingsSchema): PluginWidgetHandle<PluginSettingsSchema>;
	registerView(view: {
		id: string;
		name: string;
		mount(container: HTMLElement, signal: AbortSignal): void | (() => void);
	}): void;
	registerAction(action: {
		id: string;
		name: string;
		run: () => void | Promise<void>;
	}): void;
	placeAction(placement: {
		id: string;
		actionId: string;
		location: "sidebar" | "toolbar";
	}): void;
	cleanup(fn: () => void): void;
}
