import { describe, it, expect, vi } from "vitest";
import { renderWithProviders, screen, userEvent } from "@/lib/test-utils";
import { Button } from "@/shared/components/Button";

/**
 * Template: testing a React component with RTL.
 * Use `renderWithProviders` (Mantine + next-intl) since shared components assume
 * those providers exist. Query by accessible role/name, drive interaction with userEvent.
 */
describe("Button", () => {
	it("renders its label", () => {
		renderWithProviders(<Button>Save</Button>);
		expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
	});

	it("fires onClick when pressed", async () => {
		const onClick = vi.fn();
		renderWithProviders(<Button onClick={onClick}>Submit</Button>);

		await userEvent.click(screen.getByRole("button", { name: "Submit" }));
		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it("does not fire onClick when disabled", async () => {
		const onClick = vi.fn();
		renderWithProviders(
			<Button disabled onClick={onClick}>
				Disabled
			</Button>,
		);

		await userEvent.click(screen.getByRole("button", { name: "Disabled" }));
		expect(onClick).not.toHaveBeenCalled();
	});
});
