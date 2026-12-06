import { useTranslations } from "next-intl";
import { useState } from "react";
import { LuChevronDown, LuChevronUp } from "react-icons/lu";

const handleSendRideConfirmation = (
	method: "email" | "sms" | "both",
	setConfirmationType: (type: { method: "email" | "sms" | "both" }) => void,
	setIsSendConfirmationModalOpen: (open: boolean) => void
) => {
	setConfirmationType({ method });
	setIsSendConfirmationModalOpen(true);
};

export const SendConfirmationButton = ({
	setIsSendConfirmationModalOpen,
	setConfirmationType,
}: {
	setIsSendConfirmationModalOpen: (open: boolean) => void;
	setConfirmationType: (type: { method: "email" | "sms" | "both" }) => void;
}) => {
	const t = useTranslations("rides");
	const [isOpen, setIsOpen] = useState(false);

	return (
		<div className="relative">
			{isOpen && (
				<div>
					<ul className="text-sm text-gray-900 bg-white border border-gray-300 rounded-md p-2 mb-2 z-50 absolute bottom-9 right-0 w-full">
						<li>
							<button
								onClick={() => handleSendRideConfirmation("email", setConfirmationType, setIsSendConfirmationModalOpen)}
								className="text-left w-full hover:bg-gray-100"
							>
								{t("email")}
							</button>
						</li>
						<li>
							<button
								onClick={() => handleSendRideConfirmation("sms", setConfirmationType, setIsSendConfirmationModalOpen)}
								className="text-left w-full hover:bg-gray-100"
							>
								{t("sms")}
							</button>
						</li>
						<li>
							<button
								onClick={() => handleSendRideConfirmation("both", setConfirmationType, setIsSendConfirmationModalOpen)}
								className="text-left w-full hover:bg-gray-100"
							>
								{t("both")}
							</button>
						</li>
					</ul>
				</div>
			)}
			<button
				onClick={() => setIsOpen(!isOpen)}
				className="m-1 px-3 py-1.5 bg-orange-500 text-white rounded text-sm hover:bg-orange-600 transition-colors relative"
			>
				{t("send_confirmation")}
				<span className="ml-1">
					{isOpen ? <LuChevronUp className="inline-block" /> : <LuChevronDown className="inline-block" />}
				</span>
			</button>
		</div>
	);
};

export const MobileSendConfirmationButton = ({
	ride,
	setIsSendConfirmationModalOpen,
	setConfirmationType,
}: {
	ride: any;
	setIsSendConfirmationModalOpen: (open: boolean) => void;
	setConfirmationType: (type: { method: "email" | "sms" | "both" }) => void;
}) => {
	const t = useTranslations("rides");
	const [isOpen, setIsOpen] = useState(false);

	return (
		<div className="">
			<button
				onClick={() => setIsOpen(!isOpen)}
				className={`w-full m-1 px-3 py-1.5 text-sm hover:bg-orange-600 transition-colors ${
					isOpen ? "text-orange-500" : "text-gray-900"
				}`}
			>
				{t("send_confirmation")}
				<span className="ml-1">
					{isOpen ? <LuChevronUp className="inline-block" /> : <LuChevronDown className="inline-block" />}
				</span>
			</button>
			{isOpen && (
				<div>
					<ul className="text-sm text-gray-900 bg-gray-100 p-2 mb-2 w-full flex flex-col space-y-4 items-center">
						<li>
							<button
								onClick={() => handleSendRideConfirmation("email", setConfirmationType, setIsSendConfirmationModalOpen)}
								className="text-left w-full hover:bg-gray-100"
							>
								{t("email")}
							</button>
						</li>
						<li>
							<button
								onClick={() => handleSendRideConfirmation("sms", setConfirmationType, setIsSendConfirmationModalOpen)}
								className="text-left w-full hover:bg-gray-100"
							>
								{t("sms")}
							</button>
						</li>
						<li>
							<button
								onClick={() => handleSendRideConfirmation("both", setConfirmationType, setIsSendConfirmationModalOpen)}
								className="text-left w-full hover:bg-gray-100"
							>
								{t("both")}
							</button>
						</li>
					</ul>
				</div>
			)}
		</div>
	);
};
