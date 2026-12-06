"use client";

import { usePermissions } from "@/hooks/use-permissions";
import {
  Car,
  ChevronDown,
  ChevronRight,
  CodeXml,
  CreditCard,
  DollarSign,
  FileText,
  LayoutDashboard,
  Settings,
  Users,
  Wallet,
} from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type React from "react";
import { useMemo, useState } from "react";
import { useBranding } from "@/contexts/BrandingContext";

interface SubMenuItem {
  href: string;
  label: string;
  icon: any;
  permissionKey?: string;
  requiresPermission?: boolean;
}

interface MenuItem {
  href: string;
  label: string;
  icon: any;
  expandable?: boolean;
  permissionKey?: string;
  requiresPermission?: boolean;
  adminOnly?: boolean;
  subItems?: SubMenuItem[];
}

const menuItems: MenuItem[] = [
  {
    href: "/dashboard",
    label: "dashboard",
    icon: LayoutDashboard,
    requiresPermission: false, // Always visible
  },
  {
    href: "/accounts",
    label: "accounts",
    icon: CreditCard,
    adminOnly: true, // Only visible to is_default_admin
  },
  {
    href: "/report",
    label: "report",
    icon: FileText,
    expandable: true,
    permissionKey: "canAccessReports", // bit 32
    subItems: [
      {
        href: "/credit-line",
        label: "credit_line_log",
        icon: Wallet,
        permissionKey: "canAccessCredit", // bit 1
      },
      {
        href: "/commission",
        label: "commission",
        icon: DollarSign,
        permissionKey: "canAccessCommission", // bit 128
      },
    ],
  },
  {
    href: "/rides",
    label: "rides",
    icon: Car,
    requiresPermission: false, // Always visible
  },
  {
    href: "/settings",
    label: "settings",
    icon: Settings,
    expandable: true,
    adminOnly: true, // Only visible to is_default_admin
    subItems: [
      {
        href: "/users",
        label: "users",
        icon: Users,
        permissionKey: "canAccessAgents", // bit 4
      },
    ],
  },
];

interface MobileSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileSidebar: React.FC<MobileSidebarProps> = ({
  isOpen,
  onClose,
}) => {
  const pathname = usePathname();
  const [expandedItems, setExpandedItems] = useState<string[]>([
    "/report",
    "/settings",
  ]);
  const t = useTranslations("nav");
  const permissions = usePermissions();
  const { copyright, primaryColor, developerPortalUrl } = useBranding();

  // Filter menu items based on permissions
  const filteredMenuItems = useMemo(() => {
    return menuItems
      .map((item) => {
        // Check if item is admin-only
        if (item.adminOnly && !permissions.isAdmin) {
          return null;
        }

        // Check if user has permission for this menu item
        const hasPermission =
          item.requiresPermission === false ||
          permissions.isAdmin ||
          (item.permissionKey &&
            permissions[item.permissionKey as keyof typeof permissions]);

        if (!hasPermission && !item.adminOnly) {
          return null;
        }

        // If item has sub-items, filter them too
        if (item.subItems) {
          const filteredSubItems = item.subItems.filter(
            (subItem: SubMenuItem) => {
              return (
                subItem.requiresPermission === false ||
                permissions.isAdmin ||
                (subItem.permissionKey &&
                  permissions[
                    subItem.permissionKey as keyof typeof permissions
                  ])
              );
            }
          );

          // Only show parent if it has visible sub-items or if user is admin
          if (filteredSubItems.length === 0 && !permissions.isAdmin) {
            return null;
          }

          return { ...item, subItems: filteredSubItems };
        }

        return item;
      })
      .filter((item): item is MenuItem => item !== null); // Remove null items
  }, [permissions]);

  const handleLinkClick = () => {
    // Close mobile menu when link is clicked
    if (window.innerWidth <= 1024) {
      onClose();
    }
  };

  const toggleExpanded = (href: string) => {
    setExpandedItems((prev) =>
      prev.includes(href)
        ? prev.filter((item) => item !== href)
        : [...prev, href]
    );
  };

  const isItemActive = (href: string, subItems?: any[]) => {
    if (pathname === href) return true;
    if (subItems) {
      return subItems.some((subItem) => pathname === subItem.href);
    }
    return false;
  };

  const triggerPortal = () => {
    if (!developerPortalUrl) return;
    window.open(developerPortalUrl, "_blank");
  };

  return (
    <div
      className={`absolute ${
        isOpen ? "block" : "hidden"
      } z-50 lg:hidden w-full h-full`}
    >
      <div
        className={`w-full h-full
        left-0 z-50 bg-gray-50 dark:bg-gray-900 shadow-lg transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}
      >
        <nav className="pt-8">
          <ul className="space-y-1">
            {filteredMenuItems.map((item) => {
              const Icon = item.icon;
              const isActive = isItemActive(item.href, item.subItems);
              const isExpanded = expandedItems.includes(item.href);

              return (
                <li key={item.href}>
                  <div className="relative">
                    {item.expandable ? (
                      <button
                        onClick={() => toggleExpanded(item.href)}
                        className={`
                          w-full flex items-center justify-between px-6 py-3 text-sm font-medium transition-colors duration-200
                          ${
                            isActive
                              ? "text-orange-500 bg-white dark:bg-gray-800"
                              : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                          }
                        `}
                      >
                        <div className="flex items-center">
                          <Icon className="w-4 h-4 mr-3 text-gray-400 dark:text-gray-500" />
                          <span>{t(item.label)}</span>
                        </div>
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                        )}
                      </button>
                    ) : (
                      <Link
                        href={item.href}
                        className={`
                          flex items-center px-6 py-3 text-sm font-medium transition-colors duration-200 relative
                          ${
                            isActive
                              ? "text-orange-500 bg-white dark:bg-gray-800"
                              : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                          }
                        `}
                        onClick={handleLinkClick}
                      >
                        <Icon className="w-4 h-4 mr-3 text-gray-400 dark:text-gray-500" />
                        <span>{t(item.label)}</span>
                      </Link>
                    )}

                    {isActive && (
                      <div className="absolute right-0 top-0 bottom-0 w-1 bg-orange-500" />
                    )}
                  </div>

                  {item.expandable && isExpanded && item.subItems && (
                    <ul className="bg-gray-50 dark:bg-gray-900">
                      {item.subItems.map((subItem) => {
                        const SubIcon = subItem.icon;
                        const isSubActive = pathname === subItem.href;

                        return (
                          <li key={subItem.href} className="relative">
                            <Link
                              href={subItem.href}
                              className={`
                                flex items-center pl-12 pr-6 py-2 text-sm transition-colors duration-200
                                ${
                                  isSubActive
                                    ? "text-orange-500 bg-white dark:bg-gray-800"
                                    : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                                }
                              `}
                              onClick={handleLinkClick}
                            >
                              <span>{t(subItem.label)}</span>
                            </Link>
                            {isSubActive && (
                              <div className="absolute right-0 top-0 bottom-0 w-1 bg-orange-500" />
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gray-50 dark:bg-gray-900">
          <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
            {developerPortalUrl && (
              <button
                onClick={triggerPortal}
                style={{ cursor: `pointer`, border: `2px solid ${primaryColor}` }}
                className="mb-2 mr-1 px-4 py-2 rounded-lg text-md font-medium text-orange-500 transition-colors"
              >
                <span style={{ alignItems: `center` }} className="flex text-sm">
                  <CodeXml />
                  {t("developer_portal")}
                </span>
              </button>
            )}
            <div className="font-medium">{t("app_name")} V 1.0</div>
            <div className="mt-1">{copyright}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
