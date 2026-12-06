"use client";

import type React from "react";
import { createContext, useContext, useEffect, useState } from "react";

interface UserGuideContextType {
	page: string;
	setPage: (page: string) => void;
	setIsUserGuideModalOpen: (isOpen: boolean) => void;
	isUserGuideModalOpen: boolean;
}

const UserGuideContext = createContext<UserGuideContextType | null>(null);

export const UserGuideProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
	const [page, setPage] = useState<string>("getting_started");
	const [isUserGuideModalOpen, setIsUserGuideModalOpen] = useState<boolean>(false);

	return (
		<UserGuideContext.Provider
			value={{
				page,
				setPage,
				isUserGuideModalOpen,
				setIsUserGuideModalOpen,
			}}
		>
			{children}
		</UserGuideContext.Provider>
	);
};

export const useUserGuide = () => {
	const context = useContext(UserGuideContext);
	if (context === null) {
		throw new Error("useUserGuide must be used within a UserGuideProvider");
	}
	return context;
};
