import pageStore from "@/lib/stores/lib/use-page-store";
import { apis } from "@/shared/urls";

const useGetLocation = async (input: string, type: "place" | "address" | "both") => {
	const { stage } = pageStore.getState();

	const boundLat = 37.6213129;
	const boundLng = -122.3789554;
	const boundRadius = 200000;

	const getPlaceId = async (input: string) => {
		const response = await fetch(
			`${apis[stage].maps}/places/auto-comp?input_text=${input}&location=${boundLat},${boundLng}&radius=${boundRadius}`,
			{
				method: "GET",
			}
		);
		const data = await response.json();
		return data;
	};

	const getPlaceDetails = async (placeId: string) => {
		const response = await fetch(`${apis[stage].maps}/places/id?google_place_id=${placeId}`, {
			method: "GET",
		});
		const data = await response.json();
		return data;
	};

	if (type === "address") {
		const detailsResults = await getPlaceDetails(input);
		return detailsResults;
	}

	if (type === "both") {
		const Idresults = await getPlaceId(input);
		const detailsResults = await getPlaceDetails(Idresults.predictions.predictions[0]?.place_id || "");
		return detailsResults;
	}

	if (type === "place") {
		const Idresults = await getPlaceId(input);
		return Idresults;
	}
};

export default useGetLocation;
