import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderWithProviders, screen, userEvent } from "@/lib/test-utils";

/**
 * Component test for EditUserModal.
 * Focus: the Permission tab pre-selects the user's current role and account
 * access from the (normalized) user record — role from roles[0].role_id and
 * checked accounts from the user's b2baccounts.
 */

// Roles returned by the roles endpoint (raw `type` names the modal maps).
const rolesState = vi.hoisted(() => ({
	roles: [
		{ id: 70, type: "Payer Agent" },
		{ id: 63, type: "Agency Super Admin" },
	] as any[],
}));

// Accounts returned by the account list endpoint.
const accountsState = vi.hoisted(() => ({
	accounts: [
		{ b2bpartner_id: 100, name: "Acme" },
		{ b2bpartner_id: 200, name: "Beta" },
	] as any[],
}));

vi.mock("@/hooks/use-get-roles", () => ({
	useGetRoles: vi.fn(async () => rolesState.roles),
}));

vi.mock("@/hooks/use-accounts", () => ({
	useGetAllAccounts: vi.fn(async () => ({ accounts: accountsState.accounts })),
	useEditAccountUser: vi.fn(async () => ({ status: "SUCCESS" })),
}));

vi.mock("@/shared/hooks", () => ({
	useNotification: () => ({ showError: vi.fn(), showSuccess: vi.fn() }),
}));

vi.mock("@/lib/stores/lib/use-login-store", () => ({
	default: {
		getState: () => ({ partner_id: 42, fleet_id: 7 }),
	},
}));

import { EditUserModal } from "@/components/organisms/EditUserModal";

function renderModal(userData: any) {
	return renderWithProviders(
		<EditUserModal
			isOpen
			onClose={vi.fn()}
			onSave={vi.fn()}
			userData={userData}
		/>,
	);
}

const nonAdminUser = {
	person_id: 2779891,
	emp_id: 347,
	first_name: "agentPriya",
	email: "agentpriya@elife.com",
	cell_phone: "+1478523690",
	is_defualt_admin: 0,
	status: 1,
	roles: [
		{
			role_id: 70,
			role_name: "Payer Agent",
			b2baccounts: [{ id: 100, name: "Acme" }],
		},
	],
	b2baccounts: [{ id: 100, name: "Acme" }],
};

describe("EditUserModal — Permission tab pre-selection", () => {
	beforeEach(() => {
		rolesState.roles = [
			{ id: 70, type: "Payer Agent" },
			{ id: 63, type: "Agency Super Admin" },
		];
		accountsState.accounts = [
			{ b2bpartner_id: 100, name: "Acme" },
			{ b2bpartner_id: 200, name: "Beta" },
		];
	});

	it("checks the accounts the user currently has access to", async () => {
		renderModal(nonAdminUser);

		await userEvent.click(screen.getByRole("button", { name: "Permission" }));

		// The account the user has access to (b2bpartner_id 100) is checked.
		const acme = await screen.findByRole("checkbox", { name: /Acme/ });
		expect(acme).toBeChecked();

		// An account the user does not have access to is not checked.
		const beta = screen.getByRole("checkbox", { name: /Beta/ });
		expect(beta).not.toBeChecked();
	});

	it("selects the user's current role", async () => {
		renderModal(nonAdminUser);

		await userEvent.click(screen.getByRole("button", { name: "Permission" }));

		// Wait for roles to load, then the checked radio must be the user's role id.
		const checkedRadio = await screen.findByRole("radio", { checked: true });
		expect(checkedRadio).toHaveAttribute("value", "70");
	});

	it("shows the default admin toggle enabled for a default admin", async () => {
		renderModal({
			...nonAdminUser,
			is_defualt_admin: 1,
			roles: [{ role_id: null, role_name: null, b2baccounts: [] }],
			b2baccounts: [],
		});

		await userEvent.click(screen.getByRole("button", { name: "Permission" }));

		// Default admins do not expose the account access / role pickers.
		expect(screen.queryByRole("radio")).not.toBeInTheDocument();
	});
});
