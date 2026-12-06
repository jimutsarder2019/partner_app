import { useState, useEffect, useCallback } from "react";
import useGetLocation from "@/hooks/use-get-location";

interface LocationDropdownProps {
	inputValue: string;
	setInputValue: (value: string) => void;
	setLocationData: (data: string, field: string) => void;
	field: string;
}

const LocationDropdown = ({ inputValue, setInputValue, setLocationData, field }: LocationDropdownProps) => {
	const [isOpen, setIsOpen] = useState(false);
	const [suggestions, setSuggestions] = useState<any[]>([]);
	const [shouldUpdate, setShouldUpdate] = useState(false);

	const debounce = (func: (input: string) => void, delay: number) => {
		let timeoutId: NodeJS.Timeout;
		return (...args: [string]) => {
			clearTimeout(timeoutId);
			timeoutId = setTimeout(() => func(...args), delay);
		};
	};

	const debounceSearch = useCallback(
		debounce((input: string) => {
			getSuggestions(input);
		}, 500),
		[]
	);

	const getSuggestions = async (input: string) => {
		const suggestions = await useGetLocation(input, "place");
		setSuggestions(suggestions.predictions.predictions || []);
		setIsOpen(true);
	};

	const getPlaceDetails = async (placeId: string) => {
		const placeDetails = await useGetLocation(placeId, "address");
		return placeDetails;
	};

	const handleSuggestionClick = async (suggestion: any) => {
		setShouldUpdate(false);
		setInputValue(suggestion.description);
		setLocationData(JSON.stringify(await getPlaceDetails(suggestion.place_id)), field);
		setIsOpen(false);
	};

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setInputValue(e.target.value);
		debounceSearch(e.target.value);
	};

	return (
		<div className="relative">
			<input
				value={inputValue}
				onChange={handleInputChange}
				type="text"
				placeholder="Search for a location"
				className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:text-white"
			/>
			{isOpen && (
				<div className="absolute z-10 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 w-full mt-1 max-h-48 overflow-y-auto rounded-md shadow-lg">
					{suggestions.map((suggestion) => (
						<div
							key={suggestion.place_id}
							onClick={() => handleSuggestionClick(suggestion)}
							className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer"
						>
							{suggestion.description}
						</div>
					))}
				</div>
			)}
		</div>
	);
};

export default LocationDropdown;
