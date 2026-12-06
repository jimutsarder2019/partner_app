import { callApi } from "@/lib/callApi";
import loginStore from "@/lib/stores/lib/use-login-store";
import { apis } from "@/shared/urls";
import pageStore from "@/lib/stores/lib/use-page-store";

export const useGetRides = async (offset: number, filters: any) => {
  const { partner_id, partner_type } = loginStore.getState();

  //const _filters = JSON.parse(JSON.stringify(filters || "{}"));
  let fleet_ids: number[] = [];
  if (filters.account && filters.account.length > 0) {
    if (typeof filters.account === "string") {
      const _account = JSON.parse(filters.account);
      fleet_ids.push(parseInt(_account.fleet_id));
      _account.sub_fleet_ids.length > 0 &&
        _account.sub_fleet_ids.forEach(
          (sub_fleet: { sub_fleet_id: string }) => {
            if (sub_fleet.sub_fleet_id) {
              fleet_ids.push(parseInt(sub_fleet.sub_fleet_id));
            }
          },
        );
    } else {
      filters.account.forEach((account: any) => {
        const _account = JSON.parse(account);
        fleet_ids.push(parseInt(_account.fleet_id));
        _account.sub_fleet_ids.length > 0 &&
          _account.sub_fleet_ids.forEach(
            (sub_fleet: { sub_fleet_id: string }) => {
              if (sub_fleet.sub_fleet_id) {
                fleet_ids.push(parseInt(sub_fleet.sub_fleet_id));
              }
            },
          );
      });
    }
  }

  const pageLength = 5;
  const sqls = [134679800];
  /*134679806, 134679807*/
  // const account = JSON.parse(filters.account || "{}");

  const getRides = async (startIndex: number, sql: number) => {
    const response = await callApi({
      id: partner_id,
      pp_type: partner_type,
      rows_to_fetch: pageLength,
      sql: sql,
      version: "1.7",
      startIndex: startIndex || 0,
      ...filters,
      fromDate:
        filters.fromDate ||
        (new Date("2020-01-01").toISOString() as unknown as Date),
      toDate: filters.toDate || (new Date().toISOString() as unknown as Date),
      non_refundable: filters.serviceTypes?.nonRefundable ? 1 : 0,
      meet_and_greet: filters.serviceTypes?.meetAndGreet ? 1 : 0,
      vip: filters.serviceTypes?.vip ? 1 : 0,
      credit_ride: filters.serviceTypes?.creditRide ? 1 : 0,
      has_complaint: filters.serviceTypes?.hasComplaint ? 1 : 0,
      ride_stats: [
        filters.rideStatus?.pending ? 134610945 : "",
        filters.rideStatus?.cancelled ? 134610949 : "",
        filters.rideStatus?.accepted ? 134610947 : "",
        filters.rideStatus?.unpaid ? 134610950 : "",
      ].filter(Boolean),
      fleet_ids: fleet_ids,
      // fleet_id: account.fleet_id,
      // account_type: account.account_type,
      ride_id: filters.rideId ? Number(filters.rideId) : 0,
      utc_start: filters.fromDate
        ? Math.floor(new Date(filters.fromDate).getTime() / 1000)
        : Math.floor(new Date("2020-01-01").getTime() / 1000),
      utc_end: filters.toDate
        ? // Include the entire end day: advance from 00:00:00 to 23:59:59 (86399s)
          // so rides on the selected end date are not excluded.
          Math.floor(new Date(filters.toDate).getTime() / 1000) + 86399
        : Math.floor(
            new Date(
              new Date().setFullYear(new Date().getFullYear() + 20),
            ).getTime() / 1000,
          ),
    });
    if (
      response.results.length === 1 &&
      response.results[0].message === "ACCESS DENIED"
    )
      return [];
    return response?.results || [];
  };

  const rides1 = getRides(offset, sqls[0]);

  const rides = await Promise.all([rides1]);

  return {
    rides: [...rides[0]],
  };
};

export const useEditRide = async (
  quoteIdParams: any,
  _account: string,
  ride_id: string,
) => {
  const { stage } = pageStore.getState();
  const ses = localStorage.getItem("ses") || "";
  const modifyRideAPIs = {
    affiliate: apis[stage].modifyAffiliateRide,
    agency: apis[stage].modifyAgencyRide,
    corporate: apis[stage].modifyCorporateRide,
    partner: apis[stage].modifyPartnerRide,
  };
  // const accountData: { account_type: keyof typeof modifyRideAPIs } = JSON.parse(account);

  try {
    const response = await callApi(
      quoteIdParams,
      false,
      modifyRideAPIs.partner + `${ride_id}?ses=${ses}`,
      "PATCH",
    );

    if (response.success) {
      return { status: "success", message: "Ride updated successfully" };
    } else {
      return {
        status: "error",
        message: response.message || "Failed to update ride",
      };
    }
  } catch (error) {
    return {
      status: "error",
      message: "An error occurred while updating the ride",
    };
  }
};

export const useGetRideQuote = async (
  rideQuoteParams: any,
  rideId: string,
  _account: string,
) => {
  const { stage } = pageStore.getState();
  const ses = localStorage.getItem("ses") || "";
  const modifyRideAPIs = {
    affiliate: apis[stage].modifyAffiliateRide,
    agency: apis[stage].modifyAgencyRide,
    corporate: apis[stage].modifyCorporateRide,
    partner: apis[stage].modifyPartnerRide,
  };
  // const accountData: { account_type: keyof typeof modifyRideAPIs } = JSON.parse(account);
  console.log("rideQuoteParams", rideQuoteParams);

  try {
    const response = await callApi(
      rideQuoteParams,
      false,
      modifyRideAPIs.partner + `${rideId}/quote?ses=${ses}`,
      "POST",
    );
    console.log(response);

    if (response.quote_id) {
      return { status: "success", data: response };
    } else {
      return {
        status: "error",
        message: response.message || "Failed to get ride quote",
      };
    }
  } catch (error) {
    return {
      status: "error",
      message: "An error occurred while fetching the ride quote",
    };
  }
};

export const useEditRidePassenger = async (
  ridePassengerParams: any,
  rideId: string,
  _account: string,
) => {
  const { stage } = pageStore.getState();
  const ses = localStorage.getItem("ses") || "";
  const modifyRideAPIs = {
    affiliate: apis[stage].modifyAffiliateRide,
    agency: apis[stage].modifyAgencyRide,
    corporate: apis[stage].modifyCorporateRide,
    partner: apis[stage].modifyPartnerRide,
  };

  try {
    const response = await callApi(
      ridePassengerParams,
      false,
      modifyRideAPIs.partner + `${rideId}/passenger?ses=${ses}`,
      "PATCH",
    );
    if (response.message) {
      return { status: "success", data: response };
    } else {
      return {
        status: "error",
        message: response.message || "Failed to edit ride passenger",
      };
    }
  } catch (error) {
    return {
      status: "error",
      message: "An error occurred while editing the ride passenger",
    };
  }
};

export const usePayByCredit = async (
  payByCreditParams: any,
  _rideId: string,
  filters: any,
) => {
  const { stage } = pageStore.getState();
  const ses = localStorage.getItem("ses") || "";
  const acc = filters.account
    .map((account: any) => JSON.parse(account))
    .find(
      (account: any) => account.fleet_id === payByCreditParams.agency_fleet_id,
    );
  const apiUrl =
    apis[stage].payByCredit +
    `/${acc.b2bpartner_id}/pymt-balance/credit-logs?ses=${ses}`;
  delete payByCreditParams.agency_fleet_id;

  try {
    const response = await callApi(payByCreditParams, false, apiUrl, "POST");
    return { status: "success", data: response };
  } catch (error) {
    return {
      status: "error",
      message: "An error occurred while paying by credit",
    };
  }
};
