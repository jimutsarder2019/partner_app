import { useTranslations } from "next-intl";
import { LuChevronDown } from "react-icons/lu";

export const MoreButton = ({ setIsModalOpen }: { setIsModalOpen: (open: boolean) => void }) => {
	const t = useTranslations("rides");
	const tGeneric = useTranslations("generic");
	return (
		<button
			onClick={() => setIsModalOpen(true)}
			className="m-1 px-3 py-1.5 bg-orange-500 text-white rounded text-sm hover:bg-orange-600 transition-colors"
		>
			{tGeneric("more")}
			<LuChevronDown className="inline-block ml-1" />
		</button>
	);
};