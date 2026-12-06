"use client";

import type React from "react";
import { useState } from "react";
import { Sidebar } from "../molecules/Sidebar";
import { MobileSidebar } from "../molecules/MobileSidebar";
import { DashboardHeader } from "../molecules/DashboardHeader";
import { useIsMobile } from "@/hooks/use-mobile";
import { MobileUserSidebar } from "../molecules/MobileUserSidebar";
import { MobileLanguageSidebar } from "../molecules/MobileLanguageSidebar";
import { BookARideAccountListModal } from "./BookARideAccountListModal";
import { UserGuideModal } from "./UserGuideModal";
import { useUserGuide } from "@/contexts/UserGuideContext";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileUserMenuOpen, setIsMobileUserMenuOpen] = useState(false);
  const [isMobileLanguageMenuOpen, setIsMobileLanguageMenuOpen] =
    useState(false);
  const [isBookARideAccountsModalOpen, setIsBookARideAccountsModalOpen] =
    useState(false);
  const {
    page: selectedPage,
    isUserGuideModalOpen,
    setIsUserGuideModalOpen,
  } = useUserGuide();
  const isMobile = useIsMobile();
  const [isBookARideVisible, setBookARideVisible] = useState(false);

  const closeBookARideAccountsModal = () => {
    setIsBookARideAccountsModalOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
    setIsMobileUserMenuOpen(false);
    setIsMobileLanguageMenuOpen(false);
  };

  const toggleMobileUserMenu = () => {
    setIsMobileUserMenuOpen(!isMobileUserMenuOpen);
    setIsMobileMenuOpen(false);
    setIsMobileLanguageMenuOpen(false);
  };

  const toggleMobileLanguageMenu = () => {
    setIsMobileLanguageMenuOpen(!isMobileLanguageMenuOpen);
    setIsMobileMenuOpen(false);
  };

  const closeMobileUserMenu = () => {
    setIsMobileUserMenuOpen(false);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const closeMobileLanguageMenu = () => {
    setIsMobileLanguageMenuOpen(false);
  };

  const closeUserGuideModal = () => {
    setIsUserGuideModalOpen(false);
  };

  return (
    <div className={`relative flex flex-col h-screen bg-gray-50`}>
      <div className="relative">
        <DashboardHeader
          onMobileMenuToggle={toggleMobileMenu}
          isMobileMenuOpen={isMobileMenuOpen}
          onMobileUserMenuToggle={toggleMobileUserMenu}
          isMobileUserMenuOpen={isMobileUserMenuOpen}
          openBookARideAccountsModal={() =>
            setIsBookARideAccountsModalOpen(true)
          }
          isBookARideVisible={isBookARideVisible}
        />
      </div>

      <div className="relative flex flex-1 overflow-hidden z-0">
        {isMobile && (
          <MobileSidebar isOpen={isMobileMenuOpen} onClose={closeMobileMenu} />
        )}
        {isMobile && (
          <MobileUserSidebar
            isOpen={isMobileUserMenuOpen}
            onClose={closeMobileUserMenu}
            toggleLanguageMenu={toggleMobileLanguageMenu}
          />
        )}
        {isMobile && (
          <MobileLanguageSidebar
            isOpen={isMobileLanguageMenuOpen}
            onClose={closeMobileLanguageMenu}
            toggleLanguageMenu={toggleMobileLanguageMenu}
          />
        )}
        {!isMobile && (
          <Sidebar isOpen={isMobileMenuOpen} onClose={closeMobileMenu} />
        )}
        <main
          className={`flex-1 overflow-y-auto overflow-x-hidden ${isMobile ? `overflow-x-auto p-3` : `p-6`} bg-gray-50`}
        >
          {children}
        </main>
      </div>

      <BookARideAccountListModal
        setBookARideVisible={setBookARideVisible}
        isOpen={isBookARideAccountsModalOpen}
        onClose={closeBookARideAccountsModal}
      />
      <UserGuideModal
        page={selectedPage}
        isOpen={isUserGuideModalOpen}
        onClose={closeUserGuideModal}
      />
    </div>
  );
};
