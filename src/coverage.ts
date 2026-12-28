export interface MissedEntry {
	text: string;
	count: number;
	routes: string[];
}

interface InternalMiss {
	count: number;
	routes: Set<string>;
}

const MAX_TRACKED_MISSES = 2000;

/**
 * Collects untranslated UI strings encountered during navigation so contributors
 * can export a JSON report and expand the Turkish dictionary quickly.
 */
export class CoverageCollector {
	private hitCount = 0;
	private readonly misses = new Map<string, InternalMiss>();

	get hits(): number {
		return this.hitCount;
	}

	get uniqueMisses(): number {
		return this.misses.size;
	}

	recordHit(): void {
		this.hitCount += 1;
	}

	recordMiss(raw: string, route: string): void {
		const text = raw.replace(/\s+/g, " ").trim();
		if (!this.isCandidate(text)) return;

		const existing = this.misses.get(text);
		if (existing) {
			existing.count += 1;
			if (route) existing.routes.add(route);
			return;
		}
		if (this.misses.size >= MAX_TRACKED_MISSES) return;
		this.misses.set(text, {
			count: 1,
			routes: new Set(route ? [route] : []),
		});
	}

	topMisses(limit = 50): MissedEntry[] {
		return Array.from(this.misses.entries())
			.map(([text, info]) => ({
				text,
				count: info.count,
				routes: Array.from(info.routes).sort(),
			}))
			.sort((a, b) => b.count - a.count || a.text.localeCompare(b.text))
			.slice(0, limit);
	}

	exportDocument(dictionarySize: number, ruleCount: number): string {
		const payload = {
			plugin: "tr-language-pack",
			exportedAt: new Date().toISOString(),
			stats: {
				dictionarySize,
				ruleCount,
				hits: this.hitCount,
				uniqueMisses: this.misses.size,
			},
			untranslated: this.topMisses(MAX_TRACKED_MISSES),
		};
		return `${JSON.stringify(payload, null, 2)}\n`;
	}

	private isCandidate(text: string): boolean {
		if (text.length < 2 || text.length > 140) return false;
		// Skip pure numbers, symbols, URLs, paths, emails, API keys/tokens, or already Turkish text
		if (!/[A-Za-z]/.test(text)) return false;
		if (/^(https?:\/\/|mailto:|\/|~[\\/]|[A-Za-z]:\\)/.test(text)) return false;
		if (/\S+@\S+\.\S+/.test(text)) return false;
		if (/^(sk-|pk-|AIza|ghp_|github_pat_|xox[baprs]-)/i.test(text)) return false;
		if (/^[A-Za-z0-9_-]{28,}$/.test(text)) return false;
		if (/[ğüşöçıİĞÜŞÖÇ]/.test(text)) return false;
		return true;
	}
}
