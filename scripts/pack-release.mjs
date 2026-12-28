import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const dist = path.join(root, "dist");
const releaseDir = path.join(root, "release");
const manifest = JSON.parse(fs.readFileSync(path.join(dist, "manifest.json"), "utf8"));

fs.mkdirSync(releaseDir, { recursive: true });
const zipName = `${manifest.id}-v${manifest.version}.zip`;
const zipPath = path.join(releaseDir, zipName);

if (fs.existsSync(zipPath)) {
	fs.rmSync(zipPath, { force: true });
}

if (process.platform === "win32") {
	// Built-in Windows 10/11 bsdtar writes POSIX '/' archive separators (safe for macOS/Linux)
	execFileSync("tar.exe", ["-a", "-c", "-f", zipPath, "-C", root, "dist"], {
		stdio: "inherit",
	});
} else {
	execFileSync("zip", ["-r", zipPath, "dist"], { cwd: root, stdio: "inherit" });
}

const sizeKb = (fs.statSync(zipPath).size / 1024).toFixed(1);
console.log(`Packed release archive -> ${zipPath} (${sizeKb} KB)`);
