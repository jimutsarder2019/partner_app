import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/callApi", () => ({ callApi: vi.fn() }));
vi.mock("@/lib/stores/lib/use-login-store", () => ({
	default: { getState: () => ({ partner_id: 42, partner_type: "agency" }) },
}));
vi.mock("@/lib/stores/lib/use-page-store", () => ({
	default: { getState: () => ({ stage: "dev" }) },
}));

import { callApi } from "@/lib/callApi";
import {
	useGetRides,
	useEditRide,
	useGetRideQuote,
	useEditRidePassenger,
	usePayByCredit,
} from "@/hooks/use-rides";

const mockedCallApi = callApi as unknown as ReturnType<typeof vi.fn>;

beforeEach(() => {
	mockedCallApi.mockReset();
	localStorage.setItem("ses", "tok");
});

describe("useGetRides", () => {
	it("parses a single (string) account into fleet_ids and returns the rides", async () => {
		mockedCallApi.mockResolvedValue({ results: [{ ride_id: 1 }] });
		const filters = {
			account: JSON.stringify({ fleet_id: "10", sub_fleet_ids: [{ sub_fleet_id: "11" }] }),
		};

		const { rides } = await useGetRides(0, filters);

		expect(rides).toEqual([{ ride_id: 1 }]);
		const payload = mockedCallApi.mock.calls[0][0];
		expect(payload.fleet_ids).toEqual([10, 11]);
		expect(payload.id).toBe(42);
		expect(payload.pp_type).toBe("agency");
	});

	it("parses an array of accounts into fleet_ids", async () => {
		mockedCallApi.mockResolvedValue({ results: [] });
		const filters = {
			account: [
				JSON.stringify({ fleet_id: "10", sub_fleet_ids: [] }),
				JSON.stringify({ fleet_id: "20", sub_fleet_ids: [] }),
			],
		};
		await useGetRides(0, filters);
		expect(mockedCallApi.mock.calls[0][0].fleet_ids).toEqual([10, 20]);
	});

	it("maps service types and ride statuses to API flags", async () => {
		mockedCallApi.mockResolvedValue({ results: [] });
		await useGetRides(0, {
			serviceTypes: { vip: true, meetAndGreet: true },
			rideStatus: { pending: true, cancelled: true },
		});
		const payload = mockedCallApi.mock.calls[0][0];
		expect(payload.vip).toBe(1);
		expect(payload.meet_and_greet).toBe(1);
		expect(payload.non_refundable).toBe(0);
		expect(payload.ride_stats).toEqual([134610945, 134610949]);
	});

	it("returns no rides when the API responds ACCESS DENIED", async () => {
		mockedCallApi.mockResolvedValue({ results: [{ message: "ACCESS DENIED" }] });
		const { rides } = await useGetRides(0, {});
		expect(rides).toEqual([]);
	});

	it("sets utc_end to the last second of the end day (start-of-day + 86399)", async () => {
		mockedCallApi.mockResolvedValue({ results: [] });
		await useGetRides(0, { fromDate: "2026-07-10", toDate: "2026-07-10" });

		const payload = mockedCallApi.mock.calls[0][0];
		const startOfDay = Math.floor(new Date("2026-07-10").getTime() / 1000);
		expect(payload.utc_start).toBe(startOfDay);
		expect(payload.utc_end).toBe(startOfDay + 86399); // 23:59:59
		// A single-day range still spans the whole day.
		expect(payload.utc_end - payload.utc_start).toBe(86399);
	});
});

describe("useEditRide", () => {
	it("returns success when the response succeeds", async () => {
		mockedCallApi.mockResolvedValue({ success: true });
		expect(await useEditRide({}, "acc", "1")).toEqual({
			status: "success",
			message: "Ride updated successfully",
		});
	});

	it("returns the server error message when not successful", async () => {
		mockedCallApi.mockResolvedValue({ success: false, message: "nope" });
		expect(await useEditRide({}, "acc", "1")).toEqual({ status: "error", message: "nope" });
	});

	it("returns a generic error when the call throws", async () => {
		mockedCallApi.mockRejectedValue(new Error("x"));
		expect(await useEditRide({}, "acc", "1")).toEqual({
			status: "error",
			message: "An error occurred while updating the ride",
		});
	});
});

describe("useGetRideQuote", () => {
	it("returns success with data when a quote_id is present", async () => {
		mockedCallApi.mockResolvedValue({ quote_id: 99, price: 10 });
		expect(await useGetRideQuote({}, "1", "acc")).toEqual({
			status: "success",
			data: { quote_id: 99, price: 10 },
		});
	});

	it("returns error when no quote_id is returned", async () => {
		mockedCallApi.mockResolvedValue({ message: "bad" });
		expect(await useGetRideQuote({}, "1", "acc")).toEqual({ status: "error", message: "bad" });
	});
});

describe("useEditRidePassenger", () => {
	it("returns success when a message is returned", async () => {
		mockedCallApi.mockResolvedValue({ message: "updated" });
		expect(await useEditRidePassenger({}, "1", "acc")).toEqual({
			status: "success",
			data: { message: "updated" },
		});
	});

	it("returns error when the call throws", async () => {
		mockedCallApi.mockRejectedValue(new Error("x"));
		expect(await useEditRidePassenger({}, "1", "acc")).toEqual({
			status: "error",
			message: "An error occurred while editing the ride passenger",
		});
	});
});

describe("usePayByCredit", () => {
	it("finds the matching account, strips agency_fleet_id, and posts", async () => {
		mockedCallApi.mockResolvedValue({ ok: 1 });
		const filters = {
			account: [JSON.stringify({ fleet_id: 7, b2bpartner_id: 99, sub_fleet_ids: [] })],
		};
		const params = { agency_fleet_id: 7, amount: 5 };

		const result = await usePayByCredit(params, "1", filters);

		expect(result).toEqual({ status: "success", data: { ok: 1 } });
		const postedPayload = mockedCallApi.mock.calls[0][0];
		expect(postedPayload).not.toHaveProperty("agency_fleet_id");
		expect(postedPayload).toEqual({ amount: 5 });
	});

	it("returns a generic error when the call throws", async () => {
		mockedCallApi.mockRejectedValue(new Error("x"));
		const filters = {
			account: [JSON.stringify({ fleet_id: 7, b2bpartner_id: 99, sub_fleet_ids: [] })],
		};
		expect(await usePayByCredit({ agency_fleet_id: 7 }, "1", filters)).toEqual({
			status: "error",
			message: "An error occurred while paying by credit",
		});
	});
});
