import type {
	PluginDisposable,
	PluginFrontendContext,
	PluginSettingsRow,
	PluginSettingsSchema,
	PluginWidgetHandle,
} from "./types";
import { DICTIONARY_CORE } from "./dictionary.core";
import { DICTIONARY_PLUGINS } from "./dictionary.plugins";
import { DICTIONARY_SETTINGS } from "./dictionary.settings";
import { TEMPLATE_RULES } from "./templates";
import { createTranslator } from "./matcher";
import { installDomTranslator, type DomTranslator } from "./engine";
import { CoverageCollector } from "./coverage";
import { DEFAULT_SETTINGS, normalizeSettings, type PluginSettings } from "./settings";

const VIEW_ID = "tr-language-status";
const ACTION_ID = "toggle-tr";

export function activate(ctx: PluginFrontendContext): void {
	const dictionary = { ...DICTIONARY_CORE, ...DICTIONARY_PLUGINS, ...DICTIONARY_SETTINGS };
	const translator = createTranslator(dictionary, TEMPLATE_RULES);
	const coverage = new CoverageCollector();
	const settings: PluginSettings = { ...DEFAULT_SETTINGS };

	let engine: DomTranslator | undefined;
	let settingsHandle: PluginWidgetHandle<PluginSettingsSchema> | undefined;
	let hostLanguage = "";
	let languageOverridden = false;

	const currentRoute = (): string => {
		try {
			return ctx.app.pathname() || "/";
		} catch {
			return "/";
		}
	};

	const hostIsTurkish = (): boolean => {
		if (languageOverridden) return false;
		const lang = document.documentElement.lang?.toLowerCase() ?? "";
		return lang.startsWith("tr") || document.documentElement.hasAttribute("data-lh-i18n");
	};

	const translate = (text: string): string | undefined => {
		const result = translator.translate(text, { scope: settings.scope });
		if (result !== undefined) coverage.recordHit();
		return result;
	};

	const onMiss = (text: string, source: "text" | "attribute", attribute?: string): void => {
		coverage.recordMiss(text, currentRoute());
		if (settings.showUntranslated) {
			console.debug(
				`[tr-language-pack] çevrilmedi (${source}${attribute ? `:${attribute}` : ""}): ${text}`,
			);
		}
	};

	const installEngine = (): void => {
		if (engine || !settings.ui || hostIsTurkish()) return;
		engine = installDomTranslator({
			translate,
			protectContent: settings.protectContent,
			onMiss,
			onError: error => console.warn("[tr-language-pack] çeviri hatası", error),
		});
		if (!languageOverridden && !document.documentElement.lang.toLowerCase().startsWith("tr")) {
			hostLanguage = document.documentElement.lang;
			document.documentElement.lang = "tr";
			languageOverridden = true;
		}
		document.documentElement.setAttribute("data-lh-tr-pack", "active");
	};

	const removeEngine = (): void => {
		engine?.dispose();
		engine = undefined;
		document.documentElement.removeAttribute("data-lh-tr-pack");
		if (languageOverridden) {
			document.documentElement.lang = hostLanguage;
			languageOverridden = false;
		}
	};

	const rows = (): PluginSettingsRow[] => [
		{
			key: "ui",
			type: "toggle",
			label: "Arayüz Türkçeleştirme",
			description: "LearnHarness menü, buton ve ayar metinlerini DOM katmanında Türkçeye çevirir.",
			value: settings.ui,
			onChange: value => apply({ ui: value }),
		},
		{
			key: "teaching",
			type: "toggle",
			label: "Türkçe Öğretim Talimatı",
			description: "Öğretmen, seviye tespiti ve alıştırma ajanlarına Türkçe çıktı kuralı ekler (sonraki mesajdan itibaren geçerli).",
			value: settings.teaching,
			onChange: value => apply({ teaching: value }),
		},
		{
			key: "protectContent",
			type: "toggle",
			label: "İçerik Koruması",
			description: "Sohbet mesajları, kod blokları, LaTeX formülleri ve PDF içeriğine dokunmaz (açık kalması önerilir).",
			value: settings.protectContent,
			onChange: value => apply({ protectContent: value }),
		},
		{
			key: "showUntranslated",
			type: "toggle",
			label: "Hata Ayıklama: Çevrilmeyenleri Günlükle",
			description: "Sözlükte bulunmayan İngilizce arayüz metinlerini geliştirici konsoluna yazar.",
			value: settings.showUntranslated,
			onChange: value => apply({ showUntranslated: value }),
		},
		{
			key: "scope",
			type: "dropdown",
			label: "Eşleştirme Kapsamı",
			description: "Dengeli mod tam eşleşmeye ek olarak sayı ve zaman şablonlarını da çevirir.",
			options: [
				{ value: "balanced", label: "Dengeli (Tam + Şablonlar)" },
				{ value: "strict", label: "Katı (Yalnızca Tam Eşleşme)" },
			],
			value: settings.scope,
			onChange: value => apply({ scope: value === "strict" ? "strict" : "balanced" }),
		},
	];

	const apply = async (patch: Partial<PluginSettings>): Promise<void> => {
		Object.assign(settings, patch);
		settingsHandle?.update({ rows: rows() });
		try {
			await ctx.call("setSettings", settings);
		} catch (error) {
			console.warn("[tr-language-pack] ayarlar kaydedilemedi", error);
		}
		if (patch.ui !== undefined || patch.protectContent !== undefined || patch.scope !== undefined) {
			removeEngine();
			installEngine();
		}
	};

	const metric = (label: string, value: string | number): HTMLElement => {
		const box = document.createElement("div");
		box.className = "lh-tr-metric";
		const strong = document.createElement("strong");
		strong.textContent = String(value);
		const span = document.createElement("span");
		span.textContent = label;
		box.append(strong, span);
		return box;
	};

	const renderStatus = (
		container: HTMLElement,
		signal: AbortSignal,
		disposables: PluginDisposable[],
		refresh: () => void,
	): void => {
		for (const d of disposables.splice(0)) d.dispose();
		container.replaceChildren();

		const root = document.createElement("div");
		root.className = "lh-tr-status";
		root.setAttribute("data-lh-tr-ignore", "true");
		container.append(root);

		const title = document.createElement("h2");
		title.textContent = "Türkçe Dil Paketi";
		const lead = document.createElement("p");
		lead.textContent = hostIsTurkish()
			? "Uygulama yerleşik Türkçe desteğine sahip; çift çeviriyi önlemek için DOM çevirisi devre dışı bırakıldı."
			: "Topluluk Türkçe dil paketi: arayüz metinlerini DOM katmanında çevirir ve ajanlara Türkçe öğretim talimatı ekler.";
		root.append(title, lead);

		const metrics = document.createElement("div");
		metrics.className = "lh-tr-metrics";
		metrics.append(
			metric("Sözlük Kaydı", translator.size),
			metric("Şablon Kuralı", translator.ruleCount),
			metric("Çevrilen", coverage.hits),
			metric("Eksik (Tekil)", coverage.uniqueMisses),
		);
		root.append(metrics);

		const actions = document.createElement("div");
		actions.className = "lh-tr-actions";
		root.append(actions);

		const rescanButton = ctx.ui.mountButton(
			actions,
			{
				label: "Yeniden Tara",
				onClick: () => {
					engine?.rescan();
					refresh();
				},
			},
			{ signal },
		);

		const exportButton = ctx.ui.mountButton(
			actions,
			{
				label: "Eksikleri JSON İndir",
				onClick: () => {
					const blob = new Blob([coverage.exportDocument(translator.size, translator.ruleCount)], {
						type: "application/json",
					});
					const url = URL.createObjectURL(blob);
					const link = document.createElement("a");
					link.href = url;
					link.download = `tr-untranslated-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.json`;
					link.click();
					window.setTimeout(() => URL.revokeObjectURL(url), 1000);
				},
			},
			{ signal },
		);

		disposables.push(rescanButton, exportButton);

		const privacyNote = document.createElement("p");
		privacyNote.textContent =
			"Not: Eksik metinler JSON dosyasını GitHub'da paylaşmadan önce oturum veya klasör adı gibi kişisel bilgiler içermediğini kontrol edin.";
		root.append(privacyNote);

		const heading = document.createElement("h3");
		heading.textContent = `Çevrilmemiş Metinler (İlk ${Math.min(50, coverage.uniqueMisses)})`;
		root.append(heading);

		const list = document.createElement("div");
		list.className = "lh-tr-misses";
		const misses = coverage.topMisses(50);
		if (misses.length === 0) {
			const empty = document.createElement("div");
			empty.className = "lh-tr-empty";
			empty.textContent = "Bu pencerede çevrilmemiş metin kaydı yok.";
			list.append(empty);
		} else {
			for (const miss of misses) {
				const row = document.createElement("div");
				row.className = "lh-tr-miss";
				const count = document.createElement("em");
				count.textContent = `×${miss.count}`;
				const text = document.createElement("span");
				text.textContent = miss.routes.length
					? `${miss.text}  ·  ${miss.routes.join(", ")}`
					: miss.text;
				row.append(count, text);
				list.append(row);
			}
		}
		root.append(list);
	};

	ctx.registerView({
		id: VIEW_ID,
		name: "Türkçe Dil Durumu",
		mount(container, signal) {
			const disposables: PluginDisposable[] = [];
			const refresh = (): void => renderStatus(container, signal, disposables, refresh);
			refresh();
			return () => {
				for (const d of disposables.splice(0)) d.dispose();
				container.replaceChildren();
			};
		},
	});

	ctx.registerAction({
		id: ACTION_ID,
		name: "Türkçe / English",
		run: async () => {
			await apply({ ui: !settings.ui });
		},
	});
	ctx.placeAction({ id: "tr-toggle-sidebar", actionId: ACTION_ID, location: "sidebar" });

	settingsHandle = ctx.registerSettings({ rows: rows() });

	installEngine();

	void (async () => {
		try {
			const loaded = normalizeSettings(await ctx.call("getSettings"));
			Object.assign(settings, loaded);
			settingsHandle?.update({ rows: rows() });
			removeEngine();
			installEngine();
		} catch (error) {
			console.warn("[tr-language-pack] ayarlar yüklenemedi, varsayılanlar kullanılıyor", error);
		}
	})();

	ctx.cleanup(() => {
		removeEngine();
	});
}
