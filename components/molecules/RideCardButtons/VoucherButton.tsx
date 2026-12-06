import { useIsMobile } from "@/hooks/use-mobile";
import { callApi } from "@/lib/callApi";
import { RideListType } from "@/lib/types/ride-filters";
import { useTranslations } from "next-intl";
import { Resolution, Margin, Options, usePDF } from "react-to-pdf";

export const VoucherButton = ({
  ride,
  setLoading,
}: {
  ride: RideListType;
  setLoading: (loading: boolean) => void;
}) => {
  const t = useTranslations("rides");
  const tGeneric = useTranslations("generic");
  const isMobile = useIsMobile();

  let createdElement: HTMLElement | null;
  console.log("ride in voucher button", ride);
  const isHoppa = ride.subsidiary_id === 6;
  const primaryColor = isHoppa ? "#539A5B" : "#FE7A1F";
  const logoUrl = isHoppa
    ? "https://cms.hoppa.com/uploads/hoppa_logo_no_strapline_2_1_94dc1f946c.svg?v=1776252521835"
    : "https://elifetransfer.s3.us-east-2.amazonaws.com/dev/home_v2/77/logo.png";

  const ICON_SVGS: Record<string, string> = {
    "icon-location.png": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><path fill="{{color}}" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>`,
    "icon-phone.png": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><path fill="{{color}}" d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>`,
    "icon-message.png": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><path fill="{{color}}" d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>`,
    "icon-whatsapp.png": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><path fill="{{color}}" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413"/></svg>`,
    "mobile-phone.png": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><path fill="{{color}}" d="M17 1.01L7 1c-1.1 0-2 .9-2 2v18c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V3c0-1.1-.9-1.99-2-1.99zM17 19H7V5h10v14z"/></svg>`,
    "Icon-passengers.png": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><path fill="{{color}}" d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>`,
    "Icon-luggages.png": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><path fill="{{color}}" d="M20 6h-3V4c0-1.1-.9-2-2-2H9c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zM9 4h6v2H9V4zm11 17H4V8h16v13z"/></svg>`,
    "icon-airplane-white.png": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><path fill="#ffffff" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>`,
  };

  const svgToDataUrl = (svg: string) =>
    `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

  const replaceIconsInContainer = (container: HTMLElement) => {
    if (!isHoppa) return;
    const imgs = Array.from(
      container.querySelectorAll("img"),
    ) as HTMLImageElement[];
    imgs.forEach((img) => {
      if (img.dataset.brandLogo === "1") return;
      const src = img.getAttribute("src") || "";
      const filename = src.split("?")[0].split("/").pop() || "";
      const svgTemplate = ICON_SVGS[filename];
      if (!svgTemplate) return;
      const isAirplane = filename === "icon-airplane-white.png";
      const colored = svgTemplate.replace(
        /\{\{color\}\}/g,
        isAirplane ? "#ffffff" : primaryColor,
      );
      img.src = svgToDataUrl(colored);
    });
  };

  const { toPDF, targetRef } = usePDF({
    filename: `ride-${ride.ride_id}-voucher.pdf`,
    method: "save",
    resolution: Resolution.LOW,
    page: {
      margin: Margin.MEDIUM,
      format: "A4",
      orientation: "portrait",
    },
    canvas: {
      mimeType: "image/png",
      qualityRatio: 1,
    },
  });

  function formatDateTime(date: Date): string {
    const options: Intl.DateTimeFormatOptions = {
      month: "long", // Full month name (e.g., "October")
      day: "numeric", // Day of the month (e.g., "26")
      year: "numeric", // Full year (e.g., "2025")
      hour: "numeric", // Hour (e.g., "8" or "8 PM")
      minute: "numeric", // Minute (e.g., "08" or "08 PM")
      hour12: true, // Use 12-hour clock with AM/PM
    };

    return new Intl.DateTimeFormat("en-US", options).format(date);
  }

  const getAdditionalInfo = async (ride: RideListType) => {
    let extraInfo = [];
    try {
      const params = {
        sql: 134679880,
        version: "1.2",
        ride_id: ride.ride_id,
      };
      const res = await callApi(params);
      if (res.results) {
        extraInfo = res.results;
      }
      return extraInfo;
    } catch (error) {
      console.error("Fetch additional info error:", error);
      return extraInfo;
    }
  };

  const initWaterMark = () => {
    const waterMark = document.createElement("div");
    waterMark.innerHTML = `<img src="${logoUrl}" data-brand-logo="1" />`;
    waterMark.style.width = "100%";
    waterMark.style.height = "95%";
    waterMark.style.position = "absolute";
    waterMark.style.top = "0%";
    waterMark.style.opacity = "0.1";
    waterMark.style.zIndex = "1000";
    waterMark.style.display = "flex";
    waterMark.style.justifyContent = "center";
    waterMark.querySelector("img")?.addEventListener("load", () => {
      const img = waterMark.querySelector("img") as HTMLImageElement;
      img.style.objectFit = "cover";
    });
    return waterMark;
  };

  const oneWayTrip = (ride: RideListType, extraInfo: any[]) => {
    console.log("extraInfo1", extraInfo);
    let waiting_time = 0;
    extraInfo.forEach((info: any) => {
      const noteJson = info.note_json ? JSON.parse(info.note_json) : {};
      if (noteJson.waitingTimeInMinutes) {
        waiting_time = noteJson.waitingTimeInMinutes;
        return;
      }
    });
    const details1 = document.createElement("div");
    details1.innerHTML = `
		<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-location.png" /><strong>${t(
      "pickup_location",
    )}:</strong> ${ride.from_address}</div>
		${
      extraInfo[0].trips[0]?.from_flight_code &&
      extraInfo[0].trips[0]?.from_flight_number
        ? `<div class="flight-number"><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-airplane-white.png" />${extraInfo[0].trips[0].from_flight_code} ${extraInfo[0].trips[0].from_flight_number}</div>`
        : ""
    }
		<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-location.png" /><strong>${t(
      "dropoff_location",
    )}:</strong> ${ride.to_address}</div>
		${
      extraInfo[0].trips[0]?.to_flight_code &&
      extraInfo[0].trips[0]?.to_flight_number
        ? `<div class="flight-number"><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-airplane-white.png" />${extraInfo[0].trips[0].to_flight_code} ${extraInfo[0].trips[0].to_flight_number}</div>`
        : ""
    }
		<div><strong>${t("pickup_time")}:</strong> ${formatDateTime(
      new Date(ride.ride_from_time_str) ||
        new Date(ride.trips[0]?.trip_start_time_str),
    )}</div>
		<div><strong>${t("waiting_time")}:</strong> ${
      waiting_time > 0
        ? waiting_time
        : ride.from_flight_sch || extraInfo[0].trips[0]?.start_flight_sch
          ? 60
          : 15
    } minutes</div>
	`;
    details1.style.border = `1px solid ${primaryColor}`;
    details1.style.width = "50%";
    details1.style.padding = "20px";
    details1.querySelectorAll("div").forEach((div) => {
      div.style.display = "flex";
      div.style.alignItems = "center";
      div.style.marginBottom = "20px";

      if (div.classList.contains("flight-number")) {
        div.style.margin = "20px 45px";
        div.style.backgroundColor = primaryColor;
        div.style.color = "white";
        div.style.padding = "5px";
        div.style.borderRadius = "5px";
        div.style.width = "fit-content";
        div.style.textAlign = "center";
        div.style.fontWeight = "400";
        div.style.fontSize = "18px";
      }

      const img = div.querySelector("img");
      if (img) {
        img.style.width = "24px";
        img.style.height = "24px";
        img.style.marginRight = "20px";
      }
    });
    return details1;
  };

  const roundTrip = (ride: RideListType, extraInfo: any[]) => {
    let waiting_time = 0;
    extraInfo.forEach((info: any) => {
      const noteJson = info.note_json ? JSON.parse(info.note_json) : {};
      if (noteJson.waitingTimeInMinutes) {
        waiting_time = noteJson.waitingTimeInMinutes;
        return;
      }
    });
    const details1 = document.createElement("div");
    details1.innerHTML = `
		<div class="ride-type-title"><strong>${t("outbound_ride")}</strong></div>
		<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-location.png" /><strong>${t(
      "pickup_location",
    )}:</strong> ${ride.from_address}</div>
		${
      extraInfo[0].trips[0]?.from_flight_code &&
      extraInfo[0].trips[0]?.from_flight_number
        ? `<div class="flight-number"><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-airplane-white.png" />${extraInfo[0].trips[0].from_flight_code} ${extraInfo[0].trips[0].from_flight_number}</div>`
        : ""
    }
		<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-location.png" /><strong>${t(
      "dropoff_location",
    )}:</strong> ${ride.to_address}</div>
		${
      extraInfo[0].trips[0]?.to_flight_code &&
      extraInfo[0].trips[0]?.to_flight_number
        ? `<div class="flight-number"><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-airplane-white.png" />${extraInfo[0].trips[0].to_flight_code} ${extraInfo[0].trips[0].to_flight_number}</div>`
        : ""
    }
		<div><strong>${t("pickup_time")}:</strong> ${formatDateTime(
      new Date(ride.ride_from_time_str) ||
        new Date(ride.trips[0]?.trip_start_time_str),
    )}</div>
		<div><strong>${t("waiting_time")}:</strong> ${
      waiting_time > 0
        ? waiting_time
        : ride.from_flight_sch || extraInfo[0].trips[0]?.start_flight_sch
          ? 60
          : 15
    } minutes</div>


		<div class="ride-type-title"><strong>${t("return_ride")}</strong></div>
		<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-location.png" /><strong>${t(
      "pickup_location",
    )}:</strong> ${ride.to_address}</div>
		${
      extraInfo[0].trips[0]?.to_flight_code &&
      extraInfo[0].trips[0]?.to_flight_number
        ? `<div class="flight-number"><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-airplane-white.png" />${extraInfo[0].trips[0].to_flight_code} ${extraInfo[0].trips[0].to_flight_number}</div>`
        : ""
    }
		<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-location.png" /><strong>${t(
      "dropoff_location",
    )}:</strong> ${ride.from_address}</div>
		${
      extraInfo[0].trips[0]?.from_flight_code &&
      extraInfo[0].trips[0]?.from_flight_number
        ? `<div class="flight-number"><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-airplane-white.png" />${extraInfo[0].trips[0].from_flight_code} ${extraInfo[0].trips[0].from_flight_number}</div>`
        : ""
    }
		<div><strong>${t("pickup_time")}:</strong> ${formatDateTime(
      new Date(ride.ride_to_time_str) ||
        new Date(extraInfo[0].trips[0]?.trip_end_time_str),
    )}</div>
		<div><strong>${t("waiting_time")}:</strong> ${
      waiting_time > 0
        ? waiting_time
        : ride.to_flight_sch || extraInfo[0].trips[0]?.to_flight_sch
          ? 60
          : 15
    } minutes</div>
	`;
    details1.style.border = `1px solid ${primaryColor}`;
    details1.style.width = "50%";
    details1.style.padding = "20px";
    details1.querySelectorAll("div").forEach((div) => {
      div.style.display = "flex";
      div.style.alignItems = "center";
      div.style.marginBottom = "20px";

      if (div.classList.contains("flight-number")) {
        div.style.margin = "20px 45px";
        div.style.backgroundColor = primaryColor;
        div.style.color = "white";
        div.style.padding = "5px";
        div.style.borderRadius = "5px";
        div.style.width = "fit-content";
        div.style.textAlign = "center";
        div.style.fontWeight = "400";
        div.style.fontSize = "18px";
      }

      if (div.classList.contains("ride-type-title")) {
        div.style.fontWeight = "700";
        div.style.fontSize = "20px";
        div.style.marginBottom = "10px";
      }

      const img = div.querySelector("img");
      if (img) {
        img.style.width = "24px";
        img.style.height = "24px";
        img.style.marginRight = "20px";
      }
    });
    return details1;
  };

  const multidayTrip = (ride: RideListType, extraInfo: any[]) => {
    let waiting_time = 0;
    extraInfo.forEach((info: any) => {
      const noteJson = info.note_json ? JSON.parse(info.note_json) : {};
      if (noteJson.waitingTimeInMinutes) {
        waiting_time = noteJson.waitingTimeInMinutes;
        return;
      }
    });
    const details1 = document.createElement("div");
    details1.innerHTML = `
			${ride.trips
        .map(
          (trip: any) => `
			<div class="ride-type-title"><strong>${tGeneric("day").charAt(0).toUpperCase() + tGeneric("day").slice(1)} ${
        trip.trip_no + 1
      }</strong></div>
			<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-location.png" /><strong>${t(
        "pickup_location",
      )}:</strong> ${trip.trip_from_address}</div>
			${
        trip.trip_flight_code && trip.trip_flight_number
          ? `<div class="flight-number"><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-airplane-white.png" />${trip.trip_flight_code} ${trip.trip_flight_number}</div>`
          : ""
      }
			${
        trip.trip_duration > 0 && trip.trip_distance > 10
          ? `<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-location.png" /><strong>${t(
              "dropoff_location",
            )}:</strong> ${trip.trip_to_address}</div>
			${
        trip.trip_flight_code && trip.trip_flight_number
          ? `<div class="flight-number"><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-airplane-white.png" />${trip.trip_flight_code} ${trip.trip_flight_number}</div>`
          : ""
      }</div>`
          : ""
      }
			<div><strong>${t("pickup_time")}:</strong> ${formatDateTime(new Date(trip.trip_start_time_str))}</div>
			${
        trip.trip_duration > 0 && trip.trip_distance < 10
          ? `<div><strong>${t("duration")}:</strong> ${Math.ceil(trip.trip_duration / 60 / 60)} ${tGeneric(
              "hours",
            )}</div>`
          : ""
      }
			<div><strong>${t("waiting_time")}:</strong> ${
        waiting_time > 0
          ? waiting_time
          : ride.from_flight_sch || extraInfo[0].trips[0]?.start_flight_sch
            ? 60
            : 15
      } minutes</div>
			`,
        )
        .join("")}
	`;
    details1.style.border = `1px solid ${primaryColor}`;
    details1.style.width = "50%";
    details1.style.padding = "20px";
    details1.querySelectorAll("div").forEach((div) => {
      div.style.display = "flex";
      div.style.alignItems = "center";
      div.style.marginBottom = "20px";

      if (div.classList.contains("flight-number")) {
        div.style.margin = "20px 45px";
        div.style.backgroundColor = primaryColor;
        div.style.color = "white";
        div.style.padding = "5px";
        div.style.borderRadius = "5px";
        div.style.width = "fit-content";
        div.style.textAlign = "center";
        div.style.fontWeight = "400";
        div.style.fontSize = "18px";
      }

      if (div.classList.contains("ride-type-title")) {
        div.style.fontWeight = "700";
        div.style.fontSize = "20px";
        div.style.marginBottom = "10px";
      }

      const img = div.querySelector("img");
      if (img) {
        img.style.width = "24px";
        img.style.height = "24px";
        img.style.marginRight = "20px";
      }
    });
    return details1;
  };

  const multidayHourlyTrip = (ride: RideListType, extraInfo: any[]) => {
    let waiting_time = 0;
    extraInfo.forEach((info: any) => {
      const noteJson = info.note_json ? JSON.parse(info.note_json) : {};
      if (noteJson.waitingTimeInMinutes) {
        waiting_time = noteJson.waitingTimeInMinutes;
        return;
      }
    });
    const details1 = document.createElement("div");
    details1.innerHTML = `
		<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-location.png" /><strong>${t(
      "pickup_location",
    )}:</strong> ${ride.from_address}</div>
		${
      extraInfo[0].trips[0]?.from_flight_code &&
      extraInfo[0].trips[0]?.from_flight_number
        ? `<div class="flight-number"><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-airplane-white.png" />${extraInfo[0].trips[0].from_flight_code} ${extraInfo[0].trips[0].from_flight_number}</div>`
        : ""
    }
		<div><strong>${t("pickup_time")}:</strong> ${formatDateTime(
      new Date(ride.ride_from_time_str) ||
        new Date(ride.trips[0]?.trip_start_time_str),
    )}</div>
		<div><strong>${t("duration")}:</strong> ${ride.trip_count} ${tGeneric("days")}</div>
		<div><strong>${t("daily_hours")}:</strong> ${Math.ceil(ride.duration / 60 / 60)} ${tGeneric("hours")}</div>
		<div><strong>${t("waiting_time")}:</strong> ${
      waiting_time > 0
        ? waiting_time
        : ride.from_flight_sch || extraInfo[0].trips[0]?.start_flight_sch
          ? 60
          : 15
    } minutes</div>
	`;
    details1.style.border = `1px solid ${primaryColor}`;
    details1.style.width = "50%";
    details1.style.padding = "20px";
    details1.querySelectorAll("div").forEach((div) => {
      div.style.display = "flex";
      div.style.alignItems = "center";
      div.style.marginBottom = "20px";

      if (div.classList.contains("flight-number")) {
        div.style.margin = "20px 45px";
        div.style.backgroundColor = primaryColor;
        div.style.color = "white";
        div.style.padding = "5px";
        div.style.borderRadius = "5px";
        div.style.width = "fit-content";
        div.style.textAlign = "center";
        div.style.fontWeight = "400";
        div.style.fontSize = "18px";
      }

      const img = div.querySelector("img");
      if (img) {
        img.style.width = "24px";
        img.style.height = "24px";
        img.style.marginRight = "20px";
      }
    });
    return details1;
  };

  const hourlyTrip = (ride: RideListType, extraInfo: any[]) => {
    let waiting_time = 0;
    extraInfo.forEach((info: any) => {
      const noteJson = info.note_json ? JSON.parse(info.note_json) : {};
      if (noteJson.waitingTimeInMinutes) {
        waiting_time = noteJson.waitingTimeInMinutes;
        return;
      }
    });
    const details1 = document.createElement("div");
    details1.innerHTML = `
		<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-location.png" /><strong>${t(
      "pickup_location",
    )}:</strong> ${ride.from_address}</div>
		${
      extraInfo[0].trips[0]?.from_flight_code &&
      extraInfo[0].trips[0]?.from_flight_number
        ? `<div class="flight-number"><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-airplane-white.png" />${extraInfo[0].trips[0].from_flight_code} ${extraInfo[0].trips[0].from_flight_number}</div>`
        : ""
    }
		<div><strong>${t("pickup_time")}:</strong> ${formatDateTime(
      new Date(ride.ride_from_time_str) ||
        new Date(ride.trips[0]?.trip_start_time_str),
    )}</div>
		<div><strong>${t("ride_duration")}:</strong> ${Math.ceil(ride.duration / 60 / 60)} ${tGeneric("hours")}</div>
		<div><strong>${t("waiting_time")}:</strong> ${
      waiting_time > 0
        ? waiting_time
        : ride.from_flight_sch || extraInfo[0].trips[0]?.start_flight_sch
          ? 60
          : 15
    } minutes</div>
	`;
    details1.style.border = `1px solid ${primaryColor}`;
    details1.style.width = "50%";
    details1.style.padding = "20px";
    details1.querySelectorAll("div").forEach((div) => {
      div.style.display = "flex";
      div.style.alignItems = "center";
      div.style.marginBottom = "20px";

      if (div.classList.contains("flight-number")) {
        div.style.margin = "20px 45px";
        div.style.backgroundColor = primaryColor;
        div.style.color = "white";
        div.style.padding = "5px";
        div.style.borderRadius = "5px";
        div.style.width = "fit-content";
        div.style.textAlign = "center";
        div.style.fontWeight = "400";
        div.style.fontSize = "18px";
      }

      const img = div.querySelector("img");
      if (img) {
        img.style.width = "24px";
        img.style.height = "24px";
        img.style.marginRight = "20px";
      }
    });
    return details1;
  };

  const initRideDetailsLeftSide = (ride: RideListType, extraInfo: any[]) => {
    console.log("extraInfo2", extraInfo);
    if (
      ride.trip_count > 1 &&
      ride.to_utc === null &&
      ride.trips.every(
        (trip: any) => trip.trip_duration > 0 && trip.trip_distance < 10,
      )
    ) {
      return multidayHourlyTrip(ride, extraInfo);
    } else if (ride.trip_count > 1 && ride.to_utc === null) {
      return multidayTrip(ride, extraInfo);
    } else if (
      ride.trip_count === 1 &&
      ride.duration > 0 &&
      ride.distance < 10
    ) {
      return hourlyTrip(ride, extraInfo);
    } else if (ride.trip_count === 2 && ride.to_utc !== null) {
      return roundTrip(ride, extraInfo);
    } else if (ride.trip_count === 1) {
      return oneWayTrip(ride, extraInfo);
    } else {
      return null;
    }
  };

  const initRideDetailsRightSide = (extraInfo: any[]) => {
    const details2 = document.createElement("div");
    details2.innerHTML = `
		<p><strong>${t("vehicle_type")}:</strong> ${extraInfo[0].vehicle_name}<br/></p>
		<p class="passenger-luggage-container"><strong>${t(
      "booked_for",
    )}:</strong> <img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/Icon-passengers.png" /> ${
      extraInfo[0].passenger_count
    }${" "}<img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/Icon-luggages.png" /> ${
      extraInfo[0].luggage_count
    }${" "}<br/></p>
		<p class="passenger-luggage-container"><strong>${t(
      "maximum",
    )}:</strong> <img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/Icon-passengers.png" /> ${
      extraInfo[0].max_passenger_count
    }${" "} <img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/Icon-luggages.png" /> ${
      extraInfo[0].max_luggage_count
    }<br/></p>
		<p><strong>${t("passenger")}:</strong> ${ride.passenger_name}<br/></p>
		<p><strong>${t("phone_number")}:</strong> ${extraInfo[0].cell_number}<br/></p>
		<p><strong>${t("sign_message")}:</strong> ${extraInfo[0].driver_sign || "-"}<br/></p>
		<p><strong>${t("notes_to_driver")}:</strong> ${extraInfo[0].driver_instruction || "-"}<br/></p>
	`;

    details2.style.border = `1px solid ${primaryColor}`;
    details2.style.padding = "20px";
    details2.style.width = "50%";
    details2.style.display = "flex";
    details2.style.flexDirection = "column";
    details2.querySelectorAll("p").forEach((p) => {
      p.style.marginBottom = "20px";
      if (p.classList.contains("passenger-luggage-container")) {
        p.style.display = "flex";
        p.style.alignItems = "center";
        p.style.gap = "10px";
      }
    });
    return details2;
  };

  const createRideInfo = (ride: RideListType, extraInfo: any[]) => {
    const detailsContainer = document.createElement("div");
    detailsContainer.style.display = "flex";
    detailsContainer.style.position = "relative";
    detailsContainer.style.justifyContent = "space-between";

    const waterMark = initWaterMark();
    if (waterMark) {
      detailsContainer.appendChild(waterMark);
    }

    const detailsWrapper = document.createElement("div");
    detailsWrapper.style.position = "relative";
    detailsWrapper.style.zIndex = "1";
    detailsWrapper.style.width = "100%";
    detailsWrapper.style.display = "flex";
    detailsWrapper.style.flexDirection = "row";
    detailsContainer.appendChild(detailsWrapper);

    const details1 = initRideDetailsLeftSide(ride, extraInfo);
    const details2 = initRideDetailsRightSide(extraInfo);
    if (details1) {
      detailsWrapper.appendChild(details1);
    }
    if (details2) {
      detailsWrapper.appendChild(details2);
    }
    return detailsContainer;
  };

  const createPassengerNotes = () => {
    const passengerInfo = document.createElement("div");
    const passengerHeader = document.createElement("div");
    passengerHeader.innerHTML = `<strong>${t("note_to_passengers")}</strong>`;
    passengerHeader.style.backgroundColor = primaryColor;
    passengerHeader.style.color = "black";
    passengerHeader.style.display = "flex";
    passengerHeader.style.justifyContent = "center";
    passengerHeader.style.alignItems = "center";
    passengerHeader.style.margin = "10px 0";
    passengerHeader.style.paddingBottom = "15px";
    passengerInfo.appendChild(passengerHeader);
    const passengerDetails = document.createElement("div");
    passengerDetails.innerHTML = `
			<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/mobile-phone.png" />${t(
        "passenger_note_1",
      )}</div>
			<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-message.png" />${t(
        "passenger_note_2",
      )}</div>
			<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-location.png" />${t(
        "passenger_note_3",
      )}</div>
			`;
    passengerDetails.querySelectorAll("div").forEach((div) => {
      div.style.width = "30%";
      div.style.display = "flex";
      div.style.flexDirection = "column";
      div.style.alignItems = "center";
      div.style.marginBottom = "10px";

      const img = div.querySelector("img");
      if (img) {
        img.style.width = "24px";
        img.style.height = "24px";
        img.style.marginRight = "20px";
      }
    });
    passengerDetails.style.display = "flex";
    passengerDetails.style.justifyContent = "space-between";
    passengerDetails.style.flexWrap = "wrap";
    passengerDetails.style.gap = "10px";
    passengerInfo.appendChild(passengerDetails);
    return passengerInfo;
  };

  const createCustomerService = () => {
    const contactInfo = document.createElement("div");
    const contactHeader = document.createElement("div");
    contactHeader.innerHTML = `<strong>${t("customer_service")}</strong>`;
    contactHeader.style.backgroundColor = primaryColor;
    contactHeader.style.color = "black";
    contactHeader.style.display = "flex";
    contactHeader.style.justifyContent = "center";
    contactHeader.style.alignItems = "center";
    contactHeader.style.margin = "10px 0";
    contactHeader.style.paddingBottom = "15px";
    contactInfo.appendChild(contactHeader);
    const contactDetails = document.createElement("div");
    const linkStyle = `color: ${primaryColor}; font-weight: 700;`;
    contactDetails.innerHTML = isHoppa
      ? `
			<div class="contact-details-container">
				<div class="parent-div">
					<h3 class="title">All customer support channels (Phone, Email, Live chat, WhatsApp &amp; Telegram) are available 24/7.</h3>
					<div class="child-div">
						<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-phone.png" /> <a style="${linkStyle}" href="tel:+441483802408">+44 14 8380 2408</a> (Telephone)</div>
						<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-whatsapp.png" /> +44 1373 489007 (WhatsApp &mdash; chats only)</div>
						<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-phone.png" /> +44 7311 032237 | @hoppagroup (Telegram /start)</div>
					</div>
				</div>
				<div class="parent-div">
					<h3 class="title">Emails</h3>
					<div class="description">
						<a style="${linkStyle}" href="mailto:support@hoppa.com">support@hoppa.com</a> (For queries on bookings prior to travel or in destination)<br/>
						<a style="${linkStyle}" href="mailto:quotes@hoppa.com">quotes@hoppa.com</a> (If you can&apos;t find exactly what you&apos;re looking for)<br/>
						<a style="${linkStyle}" href="mailto:qa@hoppa.com">qa@hoppa.com</a> (Should you need to send in a complaint)
					</div>
				</div>
				<div class="parent-div">
					<h3 class="title">Live chat</h3>
					<div class="description">On our website (<a style="${linkStyle}" href="https://www.hoppa.com">https://www.hoppa.com</a>) navigate to the top and click on the &quot;Help&quot; option, once you&apos;re on the help page you will see the chat icon at the bottom right, or right to the left of it, a button that says: &quot;Chat to us&quot;.</div>
				</div>
				<div class="parent-div">
					<h3 class="title">Important Notice</h3>
					<div class="description">Please be aware that we require at least 24 hours notice for any amendments to your booking or pick-up time.</div>
				</div>
			</div>
			`
      : `
			<div class="contact-details-container">
				<div class="parent-div">
					<h3 class="title">${t("customer_service_channels_title")}</h3>
					<div class="description">${t.markup("customer_service_channels_description", {
            guidelines: (chunks) =>
              `<a style="${linkStyle}" href="tel:+18008144204">${chunks}</a>`,
          })}</div>
					<div class="child-div">
						<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-phone.png" /> +54 11 5239-3605 (${t(
              "argentina",
            )})</div>
						<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-phone.png" /> +61 2 8311 4271 (${t(
              "australia",
            )})</div>
						<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-phone.png" /> +33 5 37 10 00 45 (${t(
              "france",
            )})</div>
						<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-phone.png" /> +852 3620 2940 (${t(
              "hong_kong",
            )})</div>
						<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-phone.png" /> +52 222 686 8160 (${t(
              "mexico",
            )})</div>
						<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-phone.png" /> +44 20 3398 8783 (${t(
              "united_kingdom",
            )})</div>
						<div><img src="https://elifetransfer.s3.us-east-2.amazonaws.com/art/rides-confirmation-download/icon-whatsapp.png" /> +1 914 604 3739 (${t(
              "whatsapp",
            )})</div>
					</div>
				<div>
				<div class="parent-div">
					<h3 class="title">${t("email_support_title")}</h3>
					<div class="description">${t.markup("email_support_description", {
            email: (chunks) =>
              `<a style="${linkStyle}" href="mailto:${chunks}">${chunks}</a>`,
          })}</div>
				</div>
				<div class="parent-div">
					<h3 class="title">${t("live_chat_support_title")}</h3>
					<div class="description">${t.markup("live_chat_support_description", {
            live_chat: (chunks) =>
              `<a style="${linkStyle}" href="${chunks}">${chunks}</a>`,
          })}</div>
				</div>
				<div class="parent-div">
					<h3 class="title">${t("important_information_title")}</h3>
					<div class="description">${t("important_information_description")}</div>
				</div>
			</div>
			`;
    const contactDetailsContainer = contactDetails.querySelector(
      ".contact-details-container",
    ) as HTMLDivElement;
    if (contactDetailsContainer) {
      contactDetailsContainer.style.width = "100%";
    }
    contactDetails.querySelectorAll(".parent-div").forEach((parentDiv) => {
      const title = parentDiv.querySelector(".title") as HTMLHeadingElement;
      if (title) {
        title.style.fontSize = "18px";
        title.style.fontWeight = "700";
        title.style.marginBottom = "10px";
        title.style.textAlign = "start";
        title.style.color = "black";
      }
      const description = parentDiv.querySelector(
        ".description",
      ) as HTMLParagraphElement;
      if (description) {
        description.style.fontSize = "14px";
        description.style.fontWeight = "400";
        description.style.marginBottom = "10px";
        description.style.textAlign = "start";
        description.style.color = "black";
      }

      const childDiv = parentDiv.querySelector(".child-div") as HTMLDivElement;
      if (childDiv) {
        childDiv.style.display = "flex";
        childDiv.style.flexDirection = "row";
        childDiv.style.alignItems = "start";
        childDiv.style.marginBottom = "10px";
        childDiv.style.justifyContent = "space-between";
        childDiv.style.flexWrap = "wrap";

        childDiv.querySelectorAll("div").forEach((div) => {
          div.style.display = "flex";
          div.style.flexDirection = "row";
          div.style.width = "30%";
          div.style.alignItems = "center";
          div.style.marginBottom = "10px";

          const img = div.querySelector("img") as HTMLImageElement;
          if (img) {
            img.style.width = "24px";
            img.style.height = "24px";
            img.style.marginRight = "20px";
          }
        });
      }
    });
    contactDetails.style.display = "flex";
    contactDetails.style.justifyContent = "space-between";
    contactDetails.style.flexWrap = "wrap";
    contactDetails.style.gap = "10px";
    contactInfo.appendChild(contactDetails);
    return contactInfo;
  };

  const createPdfElements = async (ride: RideListType, extraInfo: any[]) => {
    const container = document.createElement("div");
    targetRef.current = container;
    container.id = "container1";
    container.style.width = "100%";
    container.style.padding = "20px";
    container.style.margin = "30px";
    container.style.fontFamily = "Arial, sans-serif";

    const topDiv = document.createElement("div");
    topDiv.style.display = "flex";
    topDiv.style.justifyContent = "space-between";
    topDiv.style.alignItems = "center";
    topDiv.style.marginBottom = "20px";

    const bottomDiv = document.createElement("div");
    bottomDiv.style.display = "flex";
    bottomDiv.style.alignItems = "center";
    bottomDiv.style.margin = "20px 0";

    const title = document.createElement("h1");
    title.innerHTML = `<strong>${t("ride_id")}: ${ride.ride_id}</strong><br />`;
    title.style.fontSize = "18px";
    title.style.fontWeight = "700";
    title.style.color = primaryColor;
    topDiv.appendChild(title);

    if (extraInfo[0]?.trips && extraInfo[0]?.trips?.length > 0) {
      const tripTitle = document.createElement("h2");
      tripTitle.innerHTML = `<strong>${t("transfer_itinerary")}</strong><br />`;
      topDiv.appendChild(tripTitle);
    }

    const logo = document.createElement("img");
    logo.src = logoUrl;
    logo.dataset.brandLogo = "1";
    logo.style.width = "44px";
    logo.style.height = "27px";
    topDiv.appendChild(logo);

    const logo2 = document.createElement("img");
    logo2.src = logoUrl;
    logo2.dataset.brandLogo = "1";
    logo2.style.width = "44px";
    logo2.style.height = "27px";
    bottomDiv.appendChild(logo2);

    const line = document.createElement("div");
    line.style.width = "100%";
    line.style.height = "2px";
    line.style.backgroundColor = primaryColor;
    bottomDiv.appendChild(line);

    container.appendChild(topDiv);

    const detailsContainer = createRideInfo(ride, extraInfo);
    container.appendChild(detailsContainer);

    const passengerNotes = createPassengerNotes();
    container.appendChild(passengerNotes);

    const customerService = createCustomerService();
    container.appendChild(customerService);

    container.appendChild(bottomDiv);

    document.body.appendChild(container);
    createdElement = container;
  };

  const handleVoucher = async (
    ride: RideListType,
    setLoading: (loading: boolean) => void,
  ) => {
    setLoading(true);
    let extraInfo = await getAdditionalInfo(ride);
    console.log("extraInfo", extraInfo);
    await createPdfElements(ride, extraInfo);
    if (createdElement) {
      replaceIconsInContainer(createdElement);
    }
    toPDF();
    if (createdElement) {
      document.body.removeChild(createdElement);
    }
    setLoading(false);
  };

  return (
    <button
      onClick={() => handleVoucher(ride, setLoading)}
      className={`${
        isMobile ? "w-full" : "bg-orange-500 text-white rounded"
      } m-1 px-3 py-1.5 text-sm hover:bg-orange-600 transition-colors`}
    >
      {t("voucher")}
    </button>
  );
};
