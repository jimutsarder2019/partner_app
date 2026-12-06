import { describe, it, expect } from "vitest";
import en from "@/lib/locales/en.json";
import es from "@/lib/locales/es.json";
import fr from "@/lib/locales/fr.json";
import itIT from "@/lib/locales/it.json";
import ja from "@/lib/locales/ja.json";
import pt from "@/lib/locales/pt.json";
import tr from "@/lib/locales/tr.json";
import vi from "@/lib/locales/vi.json";
import ar from "@/lib/locales/ar.json";
import zh from "@/lib/locales/zh.json";

/**
 * Key-parity guard: every locale must define exactly the same (nested) keys as the
 * English reference. Fails the build when a new string ships untranslated, or when a
 * stale key lingers in one locale. Values are not compared — only the key structure.
 */
type Json = Record<string, unknown>;

function flattenKeys(obj: Json, prefix = ""): string[] {
	return Object.entries(obj).flatMap(([key, value]) => {
		const path = `${prefix}${key}`;
		return value && typeof value === "object" && !Array.isArray(value)
			? flattenKeys(value as Json, `${path}.`)
			: [path];
	});
}

const reference = flattenKeys(en as Json).sort();
const locales: Record<string, Json> = { es, fr, it: itIT, ja, pt, tr, vi, ar, zh } as never;

describe("locale key parity with en.json", () => {
	for (const [name, messages] of Object.entries(locales)) {
		const keys = flattenKeys(messages).sort();

		it(`${name}.json has no missing keys`, () => {
			const missing = reference.filter((k) => !keys.includes(k));
			expect(missing, `missing in ${name}.json`).toEqual([]);
		});

		it(`${name}.json has no extra keys`, () => {
			const extra = keys.filter((k) => !reference.includes(k));
			expect(extra, `extra in ${name}.json`).toEqual([]);
		});
	}
});
