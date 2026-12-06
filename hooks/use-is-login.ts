"use client";

import { usePathname, useRouter } from "next/navigation";
import * as React from "react";

export function useIsLogin() {
  const [isLogin, setIsLogin] = React.useState<boolean | undefined>(false);

  const router = useRouter();
  const pathname = usePathname();

  React.useEffect(() => {
    const isAuthPage = pathname === "/signin" || pathname === "/signup" || pathname === "/reset-password";
    const isRootPage = pathname === "/";
    const user = localStorage.getItem("auth_user");

    if (!user && !isAuthPage && !isRootPage && pathname !== "/reset-password") {
      router.push("/signin");
    } else if (!user && !isAuthPage && !isRootPage && pathname === "/reset-password") {
      router.push("/reset-password");
    } else if (user && (isAuthPage || isRootPage)) {
      router.push("/dashboard");
    } else {
      setIsLogin(true);
    }
  }, []);

  return isLogin;
}
