import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderWithProviders, screen, userEvent } from "@/lib/test-utils";

/**
 * Component test for BookARideAccountListModal.
 * Focus: the `openBookingPage` routing logic (stage + subsidiary_id -> which
 * book-ride URL is opened). We mock the account fetch, the mobile hook, and the
 * page store so we can drive each branch deterministically, and stub
 * `window.open` to assert the URL that would be opened.
 */

// Book-ride URLs the component reads from process.env. Set before import so the
// values are in place when openBookingPage runs.
process.env.NEXT_PUBLIC_BOOK_RIDE_URL = "https://dev.example.com/en";
process.env.NEXT_PUBLIC_BOOK_RIDE_URL_CHINESE = "https://dev.example.com/zh";
process.env.NEXT_PUBLIC_PROD_BOOK_RIDE_URL = "https://prod.example.com/en";
process.env.NEXT_PUBLIC_PROD_BOOK_RIDE_URL_CHINESE = "https://prod.example.com/zh";

// Mutable stage the mocked page store reports; set per test.
const storeState = vi.hoisted(() => ({ stage: "dev" as "dev" | "prod" }));

// The account list the mocked fetch returns; set per test.
const accountsState = vi.hoisted(() => ({ accounts: [] as any[] }));

vi.mock("@/hooks/use-accounts", () => ({
	useGetAllAccounts: vi.fn(async () => ({ accounts: accountsState.accounts })),
}));

vi.mock("@/hooks/use-mobile", () => ({
	useIsMobile: () => false,
}));

vi.mock("@/lib/stores/lib/use-page-store", () => ({
	default: {
		getState: () => ({ stage: storeState.stage }),
	},
}));

import { BookARideAccountListModal } from "@/components/organisms/BookARideAccountListModal";

function makeAccount(overrides: Record<string, unknown> = {}) {
	return {
		unified_id: "u-1",
		name: "Acme Travel",
		b2bpartner_id: "100",
		wl_website: "false",
		wl_address: "",
		wl_json: null,
		account_type: "agency",
		page_setting: null,
		subsidiary_id: 1,
		subsidiary_name: "Global",
		api_key: "true",
		...overrides,
	};
}

function renderModal() {
	return renderWithProviders(
		<BookARideAccountListModal
			isOpen
			onClose={vi.fn()}
			setBookARideVisible={vi.fn()}
		/>,
	);
}

describe("BookARideAccountListModal", () => {
	beforeEach(() => {
		storeState.stage = "dev";
		// Two accounts so the single-account auto-open path in useEffect doesn't fire.
		accountsState.accounts = [
			makeAccount({ b2bpartner_id: "1", name: "Alpha", subsidiary_id: 1 }),
			makeAccount({ b2bpartner_id: "2", name: "Beta", subsidiary_id: 4 }),
		];
		window.open = vi.fn();
		localStorage.clear();
	});

	it("lists the non-partner accounts once loaded", async () => {
		renderModal();

		expect(await screen.findByText("Alpha")).toBeInTheDocument();
		expect(screen.getByText("Beta")).toBeInTheDocument();
	});

	it("filters out partner accounts", async () => {
		accountsState.accounts = [
			makeAccount({ b2bpartner_id: "1", name: "Visible", account_type: "agency" }),
			makeAccount({ b2bpartner_id: "2", name: "Hidden", account_type: "partner" }),
		];
		renderModal();

		expect(await screen.findByText("Visible")).toBeInTheDocument();
		expect(screen.queryByText("Hidden")).not.toBeInTheDocument();
	});

	it("opens the Chinese dev URL for subsidiary 4 in dev stage", async () => {
		storeState.stage = "dev";
		renderModal();

		await userEvent.click(await screen.findByText("Beta"));

		expect(window.open).toHaveBeenCalledTimes(1);
		const [url, target] = (window.open as ReturnType<typeof vi.fn>).mock.calls[0];
		expect(url).toContain("https://dev.example.com/zh");
		expect(target).toBe("_blank");
	});

	it("opens the default dev URL for non-subsidiary-4 in dev stage", async () => {
		storeState.stage = "dev";
		renderModal();

		await userEvent.click(await screen.findByText("Alpha"));

		const [url] = (window.open as ReturnType<typeof vi.fn>).mock.calls[0];
		expect(url).toContain("https://dev.example.com/en");
	});

	it("opens the Chinese prod URL for subsidiary 4 in prod stage", async () => {
		storeState.stage = "prod";
		renderModal();

		await userEvent.click(await screen.findByText("Beta"));

		const [url] = (window.open as ReturnType<typeof vi.fn>).mock.calls[0];
		expect(url).toContain("https://prod.example.com/zh");
	});

	it("opens the default prod URL for non-subsidiary-4 in prod stage", async () => {
		storeState.stage = "prod";
		renderModal();

		await userEvent.click(await screen.findByText("Alpha"));

		const [url] = (window.open as ReturnType<typeof vi.fn>).mock.calls[0];
		expect(url).toContain("https://prod.example.com/en");
	});

	it("includes the account query params in the opened URL", async () => {
		storeState.stage = "dev";
		localStorage.setItem("ses", "sess-token");
		localStorage.setItem("is_admin", "1");
		renderModal();

		await userEvent.click(await screen.findByText("Alpha"));

		const [url] = (window.open as ReturnType<typeof vi.fn>).mock.calls[0];
		expect(url).toContain("ses=sess-token");
		expect(url).toContain("b2bpartner_id=1");
		expect(url).toContain("account_type=agency");
		expect(url).toContain("credit_agent=true");
	});

	it("auto-opens the booking page when only one account exists", async () => {
		const onClose = vi.fn();
		accountsState.accounts = [
			makeAccount({ b2bpartner_id: "1", name: "Solo", subsidiary_id: 1 }),
		];
		renderWithProviders(
			<BookARideAccountListModal
				isOpen
				onClose={onClose}
				setBookARideVisible={vi.fn()}
			/>,
		);

		await vi.waitFor(() => {
			expect(window.open).toHaveBeenCalledTimes(1);
		});
		expect(onClose).toHaveBeenCalled();
	});

	it("renders no modal content when closed", () => {
		renderWithProviders(
			<BookARideAccountListModal
				isOpen={false}
				onClose={vi.fn()}
				setBookARideVisible={vi.fn()}
			/>,
		);
		expect(
			screen.queryByText("Select account for booking"),
		).not.toBeInTheDocument();
	});
});
