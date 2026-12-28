import test from "node:test";
import assert from "node:assert/strict";
import { parseHTML } from "linkedom";
import { createTranslator } from "../src/matcher";
import { installDomTranslator } from "../src/engine";
import { DICTIONARY_CORE } from "../src/dictionary.core";
import { TEMPLATE_RULES } from "../src/templates";

test("DOM translator translates UI nodes and attributes, protects code/messages, and restores on dispose", () => {
	const { document } = parseHTML(`
		<html>
			<body>
				<nav>
					<button title="Toggle sidebar">Settings</button>
					<input placeholder="Search sessions..." />
					<textarea placeholder="What do you want to learn?">Settings</textarea>
					<div role="textbox" contenteditable="true" data-placeholder="What do you want to learn?" aria-placeholder="What do you want to learn?">Settings</div>
				</nav>
				<main>
					<div data-role="assistant"><p>Settings</p></div>
					<pre><code>Settings</code></pre>
					<div class="katex">Settings</div>
				</main>
			</body>
		</html>
	`);

	const tr = createTranslator(DICTIONARY_CORE, TEMPLATE_RULES);
	const engine = installDomTranslator({
		root: document.body,
		protectContent: true,
		translate: text => tr.translate(text),
	});

	const btn = document.querySelector("button")!;
	const input = document.querySelector("input")!;
	const textarea = document.querySelector("textarea")!;
	const textbox = document.querySelector("[role='textbox']")!;
	const assistantText = document.querySelector("[data-role='assistant'] p")!;
	const codeText = document.querySelector("code")!;
	const katexText = document.querySelector(".katex")!;

	assert.equal(btn.textContent, "Ayarlar");
	assert.equal(btn.getAttribute("title"), "Kenar çubuğunu aç/kapat");
	assert.equal(input.getAttribute("placeholder"), "Oturumlarda ara...");
	assert.equal(textarea.getAttribute("placeholder"), "Ne öğrenmek istiyorsun?");
	assert.equal(textarea.textContent, "Settings");
	assert.equal(textbox.getAttribute("data-placeholder"), "Ne öğrenmek istiyorsun?");
	assert.equal(textbox.getAttribute("aria-placeholder"), "Ne öğrenmek istiyorsun?");
	assert.equal(textbox.textContent, "Settings");

	// Protected content must remain untouched
	assert.equal(assistantText.textContent, "Settings");
	assert.equal(codeText.textContent, "Settings");
	assert.equal(katexText.textContent, "Settings");

	// Dispose must restore original English UI strings
	engine.dispose();
	assert.equal(btn.textContent, "Settings");
	assert.equal(btn.getAttribute("title"), "Toggle sidebar");
	assert.equal(input.getAttribute("placeholder"), "Search sessions...");
	assert.equal(textarea.getAttribute("placeholder"), "What do you want to learn?");
	assert.equal(textbox.getAttribute("data-placeholder"), "What do you want to learn?");
});
