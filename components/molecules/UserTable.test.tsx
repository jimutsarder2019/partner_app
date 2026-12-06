import { describe, it, expect, vi } from "vitest";
import { renderWithProviders, screen, userEvent } from "@/lib/test-utils";

/**
 * Component test for UserTable.
 * Focus: the table renders the (already server-paginated) users it is given
 * without any internal slicing, shows role badges + account access from the
 * normalized user shape, and delegates the >3 accounts case to the expandable
 * account list.
 */

vi.mock("@/hooks/use-mobile", () => ({
	useIsMobile: () => false,
}));

import { UserTable } from "@/components/molecules/UserTable";
import type { User } from "@/lib/types/users";

function makeUser(overrides: Partial<User> = {}): Partial<User> {
	return {
		person_id: 1,
		first_name: "Priya",
		last_name: "",
		email: "priya@test.com",
		cell_phone: "+123",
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
		...overrides,
	};
}

describe("UserTable", () => {
	it("renders every user it is given (no internal pagination slicing)", () => {
		const users = Array.from({ length: 6 }, (_, i) =>
			makeUser({ person_id: i + 1, email: `user${i + 1}@test.com` }),
		);

		renderWithProviders(
			<UserTable users={users} onEditUser={vi.fn()} />,
		);

		// Previously the table sliced to 5 rows per page; it must now show all 6.
		for (let i = 1; i <= 6; i++) {
			expect(screen.getByText(`user${i}@test.com`)).toBeInTheDocument();
		}
	});

	it("shows the role name badge for a non-admin user", () => {
		renderWithProviders(
			<UserTable users={[makeUser()]} onEditUser={vi.fn()} />,
		);

		expect(screen.getByText("Payer Agent")).toBeInTheDocument();
		expect(screen.getByText("Acme")).toBeInTheDocument();
	});

	it("shows the default admin badge for a default admin", () => {
		renderWithProviders(
			<UserTable
				users={[
					makeUser({
						is_defualt_admin: 1,
						roles: [{ role_id: null, role_name: null, b2baccounts: [] }],
					}),
				]}
				onEditUser={vi.fn()}
			/>,
		);

		expect(screen.getByText("Default Admin")).toBeInTheDocument();
	});

	it("collapses account access beyond 3 and expands on click", async () => {
		const accounts = Array.from({ length: 5 }, (_, i) => ({
			id: i + 1,
			name: `Account ${i + 1}`,
		}));
		const user = makeUser({
			b2baccounts: accounts,
			roles: [{ role_id: 1, role_name: "R", b2baccounts: accounts }],
		});

		renderWithProviders(
			<UserTable users={[user]} onEditUser={vi.fn()} />,
		);

		// Only the first 3 accounts are shown; a "More" toggle appears.
		expect(screen.getByText("Account 1")).toBeInTheDocument();
		expect(screen.getByText("Account 3")).toBeInTheDocument();
		expect(screen.queryByText("Account 4")).not.toBeInTheDocument();
		expect(screen.getByText("More")).toBeInTheDocument();

		await userEvent.click(screen.getByText("More"));

		expect(screen.getByText("Account 4")).toBeInTheDocument();
		expect(screen.getByText("Account 5")).toBeInTheDocument();
		expect(screen.getByText("Less")).toBeInTheDocument();
	});

	it("calls onEditUser when the edit button is clicked", async () => {
		const onEditUser = vi.fn();
		const user = makeUser();

		renderWithProviders(
			<UserTable users={[user]} onEditUser={onEditUser} />,
		);

		await userEvent.click(screen.getByRole("button", { name: /edit/i }));
		expect(onEditUser).toHaveBeenCalledWith(user);
	});
});
