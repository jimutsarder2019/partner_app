import { useEffect, useState } from "react";

type DropdownItem = {
	value?: string;
	label: string;
	options?: DropdownItem[];
};

type MultiStageDropdownProps = {
	list: DropdownItem[];
	classList?: string;
	selectedValue: string | null;
	setSelectedValue: (value: string | null) => void;
};

const MultiStageDropdown = ({ list, classList, selectedValue, setSelectedValue }: MultiStageDropdownProps) => {
	const [internalSelectedValue, setInternalSelectedValue] = useState<string | null>(selectedValue);
	const [history, setHistory] = useState<number[]>([]);
	const [isOpen, setIsOpen] = useState(false);
	// console.log(list, selectedValue);

	useEffect(() => {
		setInternalSelectedValue(
			list
				.flatMap((item) => {
					if (item.options && item.options.length > 0) {
						return item.options
							.map((subItem) => (subItem.value === selectedValue ? subItem.label : null))
							.filter(Boolean);
					}
					return item.value === selectedValue ? item.label : null;
				})
				.find(Boolean) || null
		);
	}, [selectedValue]);

	const handleItemClick = (item: DropdownItem, index: number) => {
		console.log(item, index);

		if (item.options && item.options.length > 0) {
			console.log(item, index);

			setHistory([...history, index]);
		} else {
			console.log(item, index);
			setSelectedValue(item.value || "");
			setInternalSelectedValue(item.label);
			setIsOpen(false);
			setHistory([]);
		}
	};

	return (
		<div className={`relative ${classList} min-w-[200px] max-w-[300px]`} tabIndex={0}>
			<button className="relative w-full text-left" onClick={() => setIsOpen(!isOpen)}>
				{internalSelectedValue || "Select an option"}
			</button>
			{isOpen && (
				<div className="absolute z-10 bg-white border border-gray-300 rounded-md shadow-lg w-full max-h-60 overflow-auto p-2 top-10 left-0">
					{history.length > 0 ? (
						<div>
							<button className="w-full text-left" onClick={() => setHistory(history.slice(0, -1))}>
								Back
							</button>
							{list[history[history.length - 1]].options?.map((item, index) => (
								<div
									key={index}
									className="flex justify-between items-center my-2 cursor-pointer hover:bg-gray-100"
									onClick={() => handleItemClick(item, index)}
								>
									{item.label}
								</div>
							))}
						</div>
					) : (
						<div>
							{list.map((item, index) => (
								<div
									key={index}
									className="flex justify-between items-center my-2 cursor-pointer hover:bg-gray-100"
									onClick={() => handleItemClick(item, index)}
								>
									<span>{item.label}</span>
									{item.options && item.options.length > 0 && <span>&gt;</span>}
								</div>
							))}
						</div>
					)}
				</div>
			)}
		</div>
	);
};

export default MultiStageDropdown;
