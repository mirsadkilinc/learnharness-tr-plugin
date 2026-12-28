import fs from "node:fs";
import path from "node:path";
import type { PluginBackendContext } from "./types";
import { DEFAULT_SETTINGS, normalizeSettings, type PluginSettings } from "./settings";

const SETTINGS_FILE = "settings.json";

export const TEACHING_INSTRUCTIONS_TR = `Dil ve anlatım kuralları (öğrenen kişiye yönelik tüm çıktılarda öncelikli olarak uy):
- Tüm açıklamalar, seviye tespit (probing) soruları, ders planları, ipuçları, geri bildirimler, özetler, quiz'ler, alıştırma yönergeleri ve bilgi grafiği düğümleri Türkçe olsun.
- Öğrenen kişi başka bir dilde yazsa bile Türkçe yanıt ver; yalnızca açıkça başka bir dile geçilmesini isterse dili değiştir.
- Kod, terminal komutları, dosya yolları, değişken adları, matematiksel formüller ve yerleşik teknik terimleri bozmadan koru; önemli bir terim ilk kez geçtiğinde Türkçe karşılığıyla birlikte parantez içinde İngilizcesini ver (örn. "bağımlılık haritası (dependency graph)").
- Doğal, açık, doğrudan ve gereksiz dolgusuz bir Türkçe kullan ("sen" diliyle hitap et).`;

function settingsPath(ctx: PluginBackendContext): string {
	return path.join(ctx.dataDirectory, SETTINGS_FILE);
}

function readSettings(file: string): PluginSettings {
	try {
		const raw = fs.readFileSync(file, "utf8");
		return normalizeSettings(JSON.parse(raw));
	} catch {
		return { ...DEFAULT_SETTINGS };
	}
}

/** Atomic write: write a sibling temp file, then rename over the target. */
function writeSettings(file: string, input: unknown): PluginSettings {
	const normalized = normalizeSettings(input);
	fs.mkdirSync(path.dirname(file), { recursive: true });
	const temporary = `${file}.${process.pid}.${Date.now()}.tmp`;
	fs.writeFileSync(temporary, `${JSON.stringify(normalized, null, 2)}\n`, "utf8");
	fs.renameSync(temporary, file);
	return normalized;
}

export function activate(ctx: PluginBackendContext): () => void {
	const file = settingsPath(ctx);
	let settings = readSettings(file);

	let unregisterInstructions: (() => void) | undefined;
	const syncTeaching = (next: PluginSettings): void => {
		if (next.teaching && !unregisterInstructions) {
			unregisterInstructions = ctx.registerInstructions({
				agents: ["teacher", "prober", "practice"],
				text: TEACHING_INSTRUCTIONS_TR,
			});
		} else if (!next.teaching && unregisterInstructions) {
			unregisterInstructions();
			unregisterInstructions = undefined;
		}
	};

	const unhandleGet = ctx.handle("getSettings", async () => settings);
	const unhandleSet = ctx.handle("setSettings", async (input: unknown) => {
		settings = writeSettings(file, input);
		syncTeaching(settings);
		return settings;
	});
	const unhandleStatus = ctx.handle("getStatus", async () => ({
		version: "0.2.3",
		teachingActive: settings.teaching,
		instructionsRegistered: unregisterInstructions !== undefined,
	}));

	syncTeaching(settings);

	return () => {
		unregisterInstructions?.();
		unregisterInstructions = undefined;
		unhandleGet();
		unhandleSet();
		unhandleStatus();
	};
}
