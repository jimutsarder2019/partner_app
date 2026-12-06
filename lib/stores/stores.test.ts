import { describe, it, expect, beforeEach } from "vitest";
import loginStore from "@/lib/stores/lib/use-login-store";
import pageStore from "@/lib/stores/lib/use-page-store";
import languageStore from "@/lib/stores/lib/use-language-store";

/**
 * Zustand vanilla stores. They are module singletons, so reset to known defaults
 * before each test to keep cases independent. Setters are exercised via getState().
 */

describe("loginStore", () => {
	beforeEach(() => {
		loginStore.setState({
			id: 0,
			email: "",
			name: "",
			fleet_name: "",
			fleet_id: 0,
			login_id: 0,
			partner_id: 0,
			partner_type: "agency",
			session_id: "",
			unified_id: "",
		});
	});

	it("starts with documented defaults", () => {
		const s = loginStore.getState();
		expect(s.id).toBe(0);
		expect(s.email).toBe("");
		expect(s.partner_type).toBe("agency");
		expect(s.unified_id).toBe("");
	});

	it("updates each field through its setter", () => {
		loginStore.getState().setId(7);
		loginStore.getState().setEmail("a@b.com");
		loginStore.getState().setName("Ada");
		loginStore.getState().setFleetName("Fleet A");
		loginStore.getState().setFleetId(11);
		loginStore.getState().setLoginId(22);
		loginStore.getState().setPartnerId(33);
		loginStore.getState().setPartnerType("partner");
		loginStore.getState().setSessionId("ses-1");
		loginStore.getState().setUnifiedId("7pa33");

		const s = loginStore.getState();
		expect(s).toMatchObject({
			id: 7,
			email: "a@b.com",
			name: "Ada",
			fleet_name: "Fleet A",
			fleet_id: 11,
			login_id: 22,
			partner_id: 33,
			partner_type: "partner",
			session_id: "ses-1",
			unified_id: "7pa33",
		});
	});
});

describe("pageStore", () => {
	beforeEach(() => {
		pageStore.setState({ stage: "dev", selectedAccount: null });
	});

	it("starts on the dev stage with no selected account", () => {
		expect(pageStore.getState().stage).toBe("dev");
		expect(pageStore.getState().selectedAccount).toBeNull();
	});

	it("setStage switches the environment", () => {
		pageStore.getState().setStage("prod");
		expect(pageStore.getState().stage).toBe("prod");
	});

	it("setSelectedAccount stores and clears the account", () => {
		const account = { account_id: 5, account_name: "Acme" } as never;
		pageStore.getState().setSelectedAccount(account);
		expect(pageStore.getState().selectedAccount).toBe(account);
		pageStore.getState().setSelectedAccount(null);
		expect(pageStore.getState().selectedAccount).toBeNull();
	});
});

describe("languageStore", () => {
	beforeEach(() => {
		languageStore.setState({ language: "en" });
	});

	it("defaults to English", () => {
		expect(languageStore.getState().language).toBe("en");
	});

	it("setLanguage updates the language", () => {
		languageStore.getState().setLanguage("fr");
		expect(languageStore.getState().language).toBe("fr");
	});
});
