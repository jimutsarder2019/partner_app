export type RideFilters = {
  rideId: string;
  bookingRef: string;
  country: string;
  account: string;
  agent: string;
  passenger: string;
  dateType: string;
  timeType: string;
  fromDate: Date | null;
  toDate: Date | null;
  orderType: string;
  orderValue: string;
  rideStatus: {
    pending: boolean;
    cancelled: boolean;
    accepted: boolean;
    unpaid: boolean;
  };
  serviceTypes: {
    vip: boolean;
    meetAndGreet: boolean;
    nonRefundable: boolean;
    creditRide: boolean;
    hasComplaint: boolean;
  };
};

type Dispatch = {
  dispatch_id: number;
  amount: number;
  currency: string;
};

type Trip = {
  trip_no: number;
  trip_start_time_str: string;
  trip_duration: number;
  trip_distance: number;
  trip_from_address: string;
  trip_to_address: string;
};

export type RideListType = {
  ride_id: string;
  fleet_id: number;
  b2bpartner_type: number;
  ride_stat: number;
  vehicle_class_id: number;
  from_address: string;
  to_address: string;
  ride_booked_time: string;
  ride_from_time_str: string;
  ride_to_time_str: string;
  type_name: string;
  type_address?: string;
  tax_number?: string;
  reference: string;
  passenger_name: string;
  is_ride_credit: number;
  trip_count: number;
  agent_name: string | null;
  to_utc: number | null;
  customer_id: string;
  amount: number;
  currency: string;
  distance: number;
  duration: number;
  country: string;
  pricing_terms: number | null;
  dispatches: Dispatch[];
  from_flight_sch: number | null;
  to_flight_sch: number | null;
  trips: Trip[];
  converted_amount?: number;
  subsidiary_id?: number;
};
