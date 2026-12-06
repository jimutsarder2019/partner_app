import type { ReactElement, ReactNode } from "react";
import { render, type RenderOptions } from "@testing-library/react";
import { MantineProvider } from "@mantine/core";
import { NextIntlClientProvider } from "next-intl";
import enMessages from "@/lib/locales/en.json";

/**
 * Wraps a component in the same top-level providers the app uses (Mantine + next-intl)
 * so component tests render the way they do in production.
 *
 * Usage:
 *   import { renderWithProviders, screen } from "@/lib/test-utils";
 *   renderWithProviders(<MyComponent />);
 */
function AllProviders({ children }: { children: ReactNode }) {
	return (
		<NextIntlClientProvider locale="en" messages={enMessages as Record<string, unknown>}>
			<MantineProvider>{children}</MantineProvider>
		</NextIntlClientProvider>
	);
}

export function renderWithProviders(
	ui: ReactElement,
	options?: Omit<RenderOptions, "wrapper">,
) {
	return render(ui, { wrapper: AllProviders, ...options });
}

// Re-export everything from RTL so tests import from a single place.
export * from "@testing-library/react";
export { default as userEvent } from "@testing-library/user-event";
