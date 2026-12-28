import test from "node:test";
import assert from "node:assert/strict";
import { createTranslator } from "../src/matcher";
import { DICTIONARY_CORE } from "../src/dictionary.core";
import { TEMPLATE_RULES } from "../src/templates";

test("exact dictionary translation preserves surrounding whitespace", () => {
	const tr = createTranslator(DICTIONARY_CORE, TEMPLATE_RULES);
	assert.equal(tr.translate("Settings"), "Ayarlar");
	assert.equal(tr.translate("  Knowledge Graph  "), "  Bilgi Grafiği  ");
});

test("template rules translate dynamic counts and time expressions", () => {
	const tr = createTranslator(DICTIONARY_CORE, TEMPLATE_RULES);
	assert.equal(tr.translate("3 sessions"), "3 oturum");
	assert.equal(tr.translate("1 session"), "1 oturum");
	assert.equal(tr.translate("5 minutes ago"), "5 dakika önce");
	assert.equal(tr.translate("Step 2 of 5"), "Adım 2 / 5");
	assert.equal(tr.translate("Version 0.9.3"), "Sürüm 0.9.3");
});

test("strict scope skips template rules", () => {
	const tr = createTranslator(DICTIONARY_CORE, TEMPLATE_RULES);
	assert.equal(tr.translate("3 sessions", { scope: "strict" }), undefined);
	assert.equal(tr.translate("Settings", { scope: "strict" }), "Ayarlar");
});
