import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { activate, TEACHING_INSTRUCTIONS_TR } from "../src/backend";
import type { AgentRole, PluginBackendContext } from "../src/types";

test("backend registers Turkish teaching instructions and persists settings", async () => {
	const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "lh-tr-backend-"));
	const handlers = new Map<string, (input: unknown) => unknown>();
	let registeredAgents: AgentRole[] = [];
	let registeredText = "";
	let unregisteredCount = 0;

	const ctx: PluginBackendContext = {
		dataDirectory: tmpDir,
		signal: new AbortController().signal,
		registerInstructions({ agents, text }) {
			registeredAgents = agents;
			registeredText = text;
			return () => {
				unregisteredCount += 1;
			};
		},
		handle(method, fn) {
			handlers.set(method, fn as (input: unknown) => unknown);
			return () => {
				handlers.delete(method);
			};
		},
	};

	const deactivate = activate(ctx);
	try {
		assert.deepEqual(registeredAgents, ["teacher", "prober", "practice"]);
		assert.equal(registeredText, TEACHING_INSTRUCTIONS_TR);

		const getSettings = handlers.get("getSettings")!;
		const setSettings = handlers.get("setSettings")!;

		const initial = (await getSettings(undefined)) as { teaching: boolean; ui: boolean };
		assert.equal(initial.teaching, true);
		assert.equal(initial.ui, true);

		await setSettings({ teaching: false, ui: true });
		assert.equal(unregisteredCount, 1);

		const savedFile = path.join(tmpDir, "settings.json");
		assert.equal(fs.existsSync(savedFile), true);
		const parsed = JSON.parse(fs.readFileSync(savedFile, "utf8"));
		assert.equal(parsed.teaching, false);
	} finally {
		deactivate();
		fs.rmSync(tmpDir, { recursive: true, force: true });
	}
});
