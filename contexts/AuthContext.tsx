"use client";

import loginStore from "@/lib/stores/lib/use-login-store";
import { usePathname, useRouter } from "next/navigation";
import type React from "react";
import { createContext, useContext, useEffect, useState } from "react";
import { callApi } from "../lib/callApi";
import { getPermissionStatus } from "../lib/permissions";
import { loginApi } from "../services/loginService";

interface User {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  empEmail?: string;
}

interface PermissionData {
  role_value: number;
  is_default_admin: number;
}

interface PermissionStatus {
  isAdmin: boolean;
  canAccessAgents: boolean;
  canAccessSettings: boolean;
  canAccessReports: boolean;
  canAccessSubAgency: boolean;
  canAccessCommission: boolean;
  canAccessPayments: boolean;
  canAccessCredit: boolean;
  canUseAgentFilter: boolean;
  showCapAndBalance: boolean;
  showCreditOnly: boolean;
  showReportsOnly: boolean;
  roleValue: number;
  grantedPermissions: number[];
}

interface AuthContextType {
  user: User | null;
  login: (
    email: string,
    password: string,
    selectedAccount?: { id: number; account_type: string },
  ) => Promise<boolean>;
  piggybackLogin: (
    email: string,
    password: string,
    employeeEmail: string,
    selectedAccount?: { id: number; account_type: string },
  ) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
  permissions: PermissionStatus | null;
  rawPermissions: PermissionData | null;
}

interface Access {
  fleet_id: any;
  fleet_name: string;
  type: string;
  partner_id: any;
  login_id: any;
  login: {
    email: string;
  };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [permissions, setPermissions] = useState<PermissionStatus | null>(null);
  const [rawPermissions, setRawPermissions] = useState<PermissionData | null>(
    null,
  );
  const router = useRouter();
  const pathname = usePathname();
  const sesKey = "ses";
  const accessKey = "access";

  const {
    setSessionId,
    setEmail,
    setPartnerType,
    setPartnerId,
    setFleetId,
    setLoginId,
    setName,
    setFleetName,
  } = loginStore.getState();

  useEffect(() => {
    // Check for existing session on mount
    const savedUser = localStorage.getItem("auth_user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    // Redirect logic based on auth state
    if (!isLoading) {
      const isAuthPage =
        pathname === "/signin" ||
        pathname === "/signup" ||
        pathname === "/reset-password";
      const isRootPage = pathname === "/";

      if (
        !user &&
        !isAuthPage &&
        !isRootPage &&
        pathname !== "/reset-password"
      ) {
        router.push("/signin");
      } else if (
        !user &&
        !isAuthPage &&
        !isRootPage &&
        pathname === "/reset-password"
      ) {
        router.push("/reset-password");
      } else if (user && (isAuthPage || isRootPage)) {
        router.push("/dashboard");
      }
    }
  }, [user, pathname, isLoading, router]);

  useEffect(() => {
    // Fetch permissions on every reload
    const fetchPermissions = async () => {
      try {
        const ses = localStorage.getItem("ses");
        if (ses && user) {
          const param = {
            sql: "134679425",
            b2bpartner_mapping_id: user?.id,
            version: "1.0",
          };
          const b2bpartnerDetail = await callApi(param, true);
          if (b2bpartnerDetail && b2bpartnerDetail.partner_type) {
            const payload = {
              sql: "134679870",
              b2bpartner_type: b2bpartnerDetail.partner_type,
              version: "1.0",
            };
            const result = await callApi(payload, true);

            // Check if result has the expected structure
            if (
              result &&
              typeof result.role_value === "number" &&
              typeof result.is_default_admin === "number"
            ) {
              const permissionData: PermissionData = {
                role_value: result.role_value,
                is_default_admin: result.is_default_admin,
              };

              setRawPermissions(permissionData);

              // Parse and set permission status
              const permissionStatus = getPermissionStatus(
                permissionData.role_value,
                permissionData.is_default_admin,
              );
              setPermissions(permissionStatus);

              // Store in localStorage for persistence
              localStorage.setItem(
                "user_permissions",
                JSON.stringify(permissionData),
              );
              localStorage.setItem(
                "is_admin",
                permissionStatus.isAdmin ? "1" : "0",
              );

              console.log("Permissions fetched:", {
                raw: permissionData,
                parsed: permissionStatus,
              });
            }
          }
        }
      } catch (error) {
        console.error("Error fetching permissions:", error);
      }
    };

    // Load from localStorage first for immediate access
    const savedPermissions = localStorage.getItem("user_permissions");
    if (savedPermissions && user) {
      try {
        const permissionData: PermissionData = JSON.parse(savedPermissions);
        setRawPermissions(permissionData);
        const permissionStatus = getPermissionStatus(
          permissionData.role_value,
          permissionData.is_default_admin,
        );
        setPermissions(permissionStatus);
      } catch (error) {
        console.error("Error loading saved permissions:", error);
      }
    }

    // Then fetch fresh permissions from API
    fetchPermissions();
  }, [user]);

  const login = async (
    email: string,
    password: string,
    selectedAccount?: { id: number; account_type: string },
  ): Promise<boolean> => {
    setIsLoading(true);

    if (email && password) {
      let payload: any = {
        email: email,
        password: password,
      };

      // Add appropriate ID field based on account type
      if (selectedAccount) {
        switch (selectedAccount.account_type) {
          case "agency":
            payload.agency_id = selectedAccount.id;
            break;
          case "affiliate":
            payload.affiliate_id = selectedAccount.id;
            break;
          case "corporate":
            payload.corp_id = selectedAccount.id;
            break;
          case "partner":
            payload.partner_id = selectedAccount.id;
            break;
          default:
            payload.account_id = selectedAccount.id;
            break;
        }
      }

      try {
        const result = await loginApi(payload);

        if (result.ses !== undefined) {
          const userData: User = {
            id:
              result?.access?.parent_partner?.partner_id ||
              result?.access?.accounts?.[0].partner_id ||
              result?.access?.id ||
              0,
            name:
              result?.access?.accounts?.[0].fleet_name ||
              result?.access?.name ||
              "User",
            email: email,
            empEmail: "",
            avatar:
              result?.access?.accounts?.[0].fleet_name
                ?.charAt(0)
                ?.toUpperCase() || "U",
          };

          setUser(userData);
          setSessionId(result?.ses);
          setEmail(result?.access?.login?.email || email);
          setPartnerType(result?.access?.accounts?.[0]?.type);
          setPartnerId(
            result?.access?.parent_partner?.partner_id ||
              result?.access?.accounts?.[0]?.partner_id ||
              result?.access?.id ||
              0,
          );
          setName(result?.access?.login?.name || "User");
          setFleetName(result?.access?.accounts?.[0].fleet_name || "User");
          setFleetId(result?.access?.accounts?.[0].fleet_id || 0);
          setLoginId(result?.access?.accounts?.[0].login_id || 0);
          if (selectedAccount) {
            localStorage.setItem("co_partner_id", selectedAccount?.id as any);
          }
          localStorage.setItem("auth_user", JSON.stringify(userData));
          localStorage.setItem(sesKey, result.ses);
          localStorage.setItem(
            `${accessKey}.login.email`,
            result?.access?.login.email,
          );
          setAccess(result?.access?.accounts?.[0]);
          setIsLoading(false);
          return true;
        }
        setIsLoading(false);
        return false;
      } catch (error) {
        console.error("Login error:", error);
        setIsLoading(false);
        return false;
      }
    }

    setIsLoading(false);
    return false;
  };

  const piggybackLogin = async (
    email: string,
    password: string,
    empEmail: string,
    selectedAccount?: { id: number; account_type: string },
  ): Promise<boolean> => {
    try {
      setIsLoading(true);
      const apiUrl = process.env.NEXT_PUBLIC_PIGGYBACK_LOGIN_API;

      if (!apiUrl) {
        throw new Error("Piggyback login API URL not configured");
      }

      let payload: any = {
        email: email,
        password: password,
        employee: empEmail,
      };

      if (selectedAccount) {
        switch (selectedAccount.account_type) {
          case "agency":
            payload.agency_id = selectedAccount.id;
            break;
          case "affiliate":
            payload.affiliate_id = selectedAccount.id;
            break;
          case "corporate":
            payload.corp_id = selectedAccount.id;
            break;
          case "partner":
            payload.partner_id = selectedAccount.id;
            break;
          default:
            payload.account_id = selectedAccount.id;
            break;
        }
      }

      const response = await fetch(apiUrl, {
        method: "POST",
        mode: "cors",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Origin: window.location.origin,
          Referer: window.location.href,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response
          .json()
          .catch(() => ({ message: "Piggyback login failed" }));
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`,
        );
      }

      const result = await response.json();

      if (result.ses !== undefined) {
        const userData: User = {
          id:
            result?.access?.accounts?.[0].partner_id ||
            result?.access?.parent_partner?.partner_id ||
            result?.access?.id ||
            0,
          name:
            result?.access?.accounts?.[0].fleet_name ||
            result?.access?.name ||
            "User",
          email: email,
          empEmail: empEmail,
          avatar:
            result?.access?.accounts?.[0].fleet_name
              ?.charAt(0)
              ?.toUpperCase() || "U",
        };

        setUser(userData);
        setSessionId(result?.ses);
        setEmail(result?.access?.login?.email || email);
        setPartnerType(result?.access?.accounts?.[0]?.type);
        setPartnerId(
          result?.access?.accounts?.[0]?.partner_id ||
            result?.access?.parent_partner?.partner_id ||
            0,
        );
        setName(result?.access?.login?.name || "User");
        setFleetName(result?.access?.accounts?.[0].fleet_name || "User");
        setFleetId(result?.access?.accounts?.[0].fleet_id || 0);
        setLoginId(result?.access?.accounts?.[0].login_id || 0);
        localStorage.setItem("auth_user", JSON.stringify(userData));
        localStorage.setItem(sesKey, result.ses);
        localStorage.setItem(
          `${accessKey}.login.email`,
          result?.access?.login.email,
        );
        if (selectedAccount) {
          localStorage.setItem("co_partner_id", selectedAccount?.id as any);
        }
        localStorage.setItem("piggybackEmail", empEmail);
        setAccess(result?.access?.accounts?.[0]);
        setIsLoading(false);
        return true;
      }
      setIsLoading(false);
      return false;
    } catch (error) {
      console.error("Login error:", error);
      setIsLoading(false);
      return false;
    }
    setIsLoading(false);
    return false;
  };

  const uuid = () => {
    let S4 = (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
    return S4 + S4 + "-" + S4 + "-" + S4 + "-" + S4 + "-" + S4 + S4 + S4;
  };

  const setAccess = (access: Access) => {
    localStorage.setItem(`${accessKey}.type`, access?.type);
    localStorage.setItem(`${accessKey}.fleet_id`, access?.fleet_id);
    localStorage.setItem(`${accessKey}.fleet_name`, access?.fleet_name);
    localStorage.setItem(`${accessKey}.login_id`, access?.login_id);
    localStorage.setItem(`${accessKey}.partner_id`, access?.partner_id);
    // generate device id
    let deviceId = localStorage.getItem("deviceId");
    if (deviceId && typeof deviceId === "string") {
      if (
        deviceId.toLowerCase() === "undefined" ||
        deviceId.toLowerCase() === "null"
      ) {
        deviceId = uuid();
        localStorage.setItem("deviceId", deviceId);
      }
    } else {
      deviceId = uuid();
      localStorage.setItem("deviceId", deviceId);
    }
    localStorage.setItem("isEmployee", 0 as any);
  };

  const logout = () => {
    setUser(null);
    localStorage.clear();
    router.push("/signin");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        piggybackLogin,
        logout,
        isLoading,
        permissions,
        rawPermissions,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
