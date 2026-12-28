import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const dist = path.join(root, "dist");
const manifestPath = path.join(dist, "manifest.json");

if (!fs.existsSync(manifestPath)) {
	throw new Error("dist/manifest.json not found. Run `npm run build` first.");
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
if (typeof manifest.id !== "string" || !/^[a-z0-9-]+$/.test(manifest.id)) {
	throw new Error(`Invalid plugin id in manifest.json: ${String(manifest.id)}`);
}

function resolvePluginsDir() {
	if (process.env.LH_PLUGINS_DIR) {
		return process.env.LH_PLUGINS_DIR;
	}
	const platform = process.platform;
	if (platform === "win32") {
		const appData = process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming");
		return path.join(appData, "LearnHarness", "data", "plugins");
	}
	if (platform === "darwin") {
		return path.join(os.homedir(), "Library", "Application Support", "LearnHarness", "data", "plugins");
	}
	const xdg = process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config");
	return path.join(xdg, "LearnHarness", "data", "plugins");
}

const pluginsDir = resolvePluginsDir();
const pluginRoot = path.join(pluginsDir, manifest.id);
const targetDir = path.join(pluginRoot, "dist");

// Clean any legacy top-level files from older installs
for (const legacy of ["manifest.json", "main.js", "backend.cjs", "styles.css"]) {
	const p = path.join(pluginRoot, legacy);
	if (fs.existsSync(p)) {
		fs.rmSync(p, { force: true });
	}
}

fs.mkdirSync(targetDir, { recursive: true });
for (const file of ["manifest.json", "main.js", "backend.cjs", "styles.css"]) {
	const src = path.join(dist, file);
	if (fs.existsSync(src)) {
		fs.copyFileSync(src, path.join(targetDir, file));
	}
}

console.log(`Installed ${manifest.id}@${manifest.version} -> ${targetDir}`);
console.log("Restart LearnHarness and enable 'Türkçe Dil Paketi' under Settings -> Community Plugins.");
