
export async function resetPassword(email: string, password: string, token: string, partnerType: string) {
    try {
        const payload = {
            newPassword: password
        };
        let resetPasswordApi = "";
        if (partnerType === "agency") {
        resetPasswordApi = process.env.NEXT_PUBLIC_AGENCY_RESET_PASSWORD_API || '';
        } else if (partnerType === "partner") {
        resetPasswordApi = process.env.NEXT_PUBLIC_PARTNER_RESET_PASSWORD_API || '';
        } else if (partnerType === "affiliate") {
        resetPasswordApi = process.env.NEXT_PUBLIC_AFFILIATE_RESET_PASSWORD_API || '';
        } else if (partnerType === "corporate") {
        resetPasswordApi = process.env.NEXT_PUBLIC_CORPORATE_RESET_PASSWORD_API || '';
        }

        if(resetPasswordApi === '') {
            throw new Error("Invalid partner type for reset password.");
        }
        const response = await fetch(`${resetPasswordApi}` + '?resetToken=' + token, {
        method: 'POST',
        mode: "cors",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "User-Agent": navigator.userAgent,
            Origin: window.location.origin,
            Referer: window.location.href,
        },
        body: JSON.stringify(payload),
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            const msg = data?.message || 'Failed to reset password';
            throw new Error(msg);
        }
        return 1;
  } catch (error) {
    console.error("Error reset password:", error);
    return [];
  }
}
