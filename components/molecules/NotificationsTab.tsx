"use client"

import { Settings } from "lucide-react"
import { useEffect, useState } from "react"
import { useNotification } from "@/shared/hooks"
import { callApi } from "../../lib/callApi";
import { useIsMobile } from "@/hooks/use-mobile";
import { useTranslations } from "next-intl";
import { useBranding } from "@/contexts/BrandingContext";

export function NotificationsTab({ account }: { account: any }) {
  const isMobile = useIsMobile();
  const t = useTranslations("notification");
  const tGeneric = useTranslations("generic");
  const { brandName, primaryColor } = useBranding();
  const [loading, setLoading] = useState<boolean>(false);

  const [smsDisabled, setSmsDisabled] = useState(false)
  const [emailDisabled, setEmailDisabled] = useState(false)
  const [logoUrl, setLogoUrl] = useState("")
  const [emailThemeColor, setEmailThemeColor] = useState(primaryColor)
  const [wlBaseUrl, setWlBaseUrl] = useState("")
  const [senderEmail, setSenderEmail] = useState("noreply@elifelimo.com")
  const [subjectBrand, setSubjectBrand] = useState(brandName)
  const [confirmationBrand, setConfirmationBrand] = useState(`${brandName} Ride`)
  const [ccEmails, setCcEmails] = useState<string[]>([])
  const [newCcEmail, setNewCcEmail] = useState("")
  const [signatureName, setSignatureName] = useState(brandName)
  const [signatureMail, setSignatureMail] = useState("booking@elifelimo.com")
  const [signaturePhone, setSignaturePhone] = useState("+18008144204")
  const [showPrice, setShowPrice] = useState(true)
  const [ccAdmin, setCcAdmin] = useState(false)
  const [showCancellationTerms, setShowCancellationTerms] = useState(true)

  const [adminEmail, setAdminEmail] = useState<string | null>(null)

  useEffect(() => {
    setSubjectBrand(brandName);
    setConfirmationBrand(`${brandName} Ride`);
    setSignatureName(brandName);
    setEmailThemeColor(primaryColor);
  }, [brandName, primaryColor]);

  // ✅ Call APIs on mount
  useEffect(() => {
    // 1. Get admin email
    const getAdminEmail = async ({ sql, version }: { sql: number, version: string }) => {
      try {
        const params = {
          sql, version,
        };
        const result = await callApi(params);
        if (result) {    
          const email = result?.email || null
          setAdminEmail(email)      
          // 2. After we have admin email, fetch partner email settings
          const getPartnerEmailSettings = async ({ sql, version, comm, media, lang, fleet_id }: 
            { sql: number , 
              version: string,
              comm: number ,
              media: number , 
              lang: string,
              fleet_id: number }) => {
            try {
              const params = {
                sql, version, comm, media, lang, fleet_id
              };
              const res = await callApi(params);
              if (!res) return
              const setting = res?.json
                ? JSON.parse(res.json)
                : {
                    config: {
                      sms_disabled: false,
                      email_disabled: false,
                      show_price: false,
                      include_cancellation: false,
                      cc_admin: false,
                      sender_email: { value: "", position: "replace" },
                      subject_line_brand: { value: "", position: "replace" },
                      confimation_line_brand: { value: "", position: "replace" },
                      support_email: { value: "", position: "replace" },
                      signiture_name: { value: "", position: "replace" },
                      signiture_email: { value: "", position: "replace" },
                      signiture_phone: { value: "", position: "replace" },
                      logo_image: "",
                      font_color: "var(--brand-primary)",
                      cc_emails: { value: ["booking@elifelimo.com"] },
                    },
                  }

              const config = setting.config

              // ✅ Update local states with API values
              setSmsDisabled(config.donot_send_confirm_sms)
              setEmailDisabled(config.donot_send_confirm_email)
              setShowPrice(config.show_price)
              setShowCancellationTerms(config.include_cancellation)
              setCcAdmin(config.cc_admin_agent)
              setSenderEmail(config.sender_email.value)
              setSubjectBrand(config.subject_line_brand.value)
              setConfirmationBrand(config.confimation_line_brand?.value ?? "")
              setSignatureName(config.signiture_name?.value ?? "")
              setSignatureMail(config.signiture_email?.value ?? "")
              setSignaturePhone(config.signiture_phone?.value ?? "")
              setLogoUrl(config.logo_image ?? "")
              setEmailThemeColor(config.font_color ?? "var(--brand-primary)")
              setWlBaseUrl(config.wl_base_url ?? "")

              // ✅ filter CC emails
              const cc = (config.cc_emails?.value || []).filter(
                (cc_email: string) => cc_email && cc_email !== adminEmail
              )
              setCcEmails(cc)
            } catch (error) {
              console.log(error);
            }
          };
          getPartnerEmailSettings({ sql: 134677845, version: "1.2", comm: 134414433, media: 134479873, lang: "eng", fleet_id: account.fleet_id });
        }
      } catch (error) {
        console.log(error);
      }
    };
    getAdminEmail({ sql: 134678195, version: "1.2" });
    
  }, []) // empty deps = run once on mount

  const addCcEmail = () => {
    if (newCcEmail && !ccEmails.includes(newCcEmail)) {
      setCcEmails([...ccEmails, newCcEmail])
      setNewCcEmail("")
    }
  }

  const removeCcEmail = (email: string) => {
    setCcEmails(ccEmails.filter((e) => e !== email))
  }

  const handleSave = async () => {
    try {
      setLoading(true);
      const postModel = {
        config: {
          donot_send_confirm_sms: smsDisabled,
          donot_send_confirm_email: emailDisabled,
          show_price: showPrice,
          include_cancellation: showCancellationTerms,
          cc_admin_agent: ccAdmin,
          sender_email: { value: senderEmail, position: "replace" },
          subject_line_brand: { value: subjectBrand, position: "replace" },
          confimation_line_brand: { value: confirmationBrand, position: "replace" },
          support_email: { value: signatureMail, position: "replace" },
          signiture_name: { value: signatureName, position: "replace" },
          signiture_email: { value: signatureMail, position: "replace" },
          signiture_phone: { value: signaturePhone, position: "replace" },
          logo_image: logoUrl,
          font_color: emailThemeColor,
          wl_base_url: wlBaseUrl,
          cc_emails: { value: ccEmails },
        }
      };
      const params = {
        sql: 134677846, 
        version: "1.3",
        comm: 134414433,
        media: 134479873,
        lang: "eng",
        json: JSON.stringify(postModel),
        fleet_id: account.fleet_id,
      };
      await updateEmailSetting(params);
    } catch (error) {
      setLoading(false);
      useNotification().showError(t("failed_to_save"));
    }
  }

  const updateEmailSetting = async ({sql, version, comm, media, lang, json, fleet_id,
    }: {
      sql: number;
      version?: string;
      comm: number;
      media: number;
      lang: string;
      json: any;
      fleet_id: number;
    }) => {
      const params = {
        sql,
        version,
        comm,
        media,
        lang,
        json,
        fleet_id,
      };
      const result = await callApi(params);
      if (result) {
        setLoading(false);
        useNotification().showSuccess(t("notification_settings_updated_successfully"));
      } else {
        throw new Error(t("failed_to_save"));
      }
    };

  return (
    <>
      <style>
        {`          
          .form-container {
            display: flex;
            justify-content: flex-start;
            width: 100%;
          }

          .form-box {
            display: flex;
            flex-wrap: nowrap;
            justify-content: space-between;
            align-items: center;
            width: 100%;
            gap: 20px 40px;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            padding: 16px 24px;
            background-color: #f9fafb;
          }

          .form-check {
            display: flex;
            align-items: center;
            font-size: 16px;
            color: #4b3621;
            cursor: pointer;
            position: relative;
          }

          .form-check input[type="checkbox"] {
            display: none;
          }

          .custom-checkbox {
            width: 18px;
            height: 18px;
            border: 2px solid var(--brand-primary);
            border-radius: 4px;
            margin-right: 8px;
            background-color: white;
            display: inline-block;
            position: relative;
            transition: all 0.2s ease;
          }

          .form-check input[type="checkbox"]:checked + .custom-checkbox {
            background-color: var(--brand-primary);
            border-color: var(--brand-primary);
          }

          .form-check input[type="checkbox"]:checked + .custom-checkbox::after {
            content: "✔";
            color: white;
            font-size: 12px;
            position: absolute;
            left: 3px;
            top: -1px;
          }

          @media (max-width: 768px) {
            .form-box {
              flex-direction: column;
              align-items: flex-start;
              justify-content: flex-start;
              gap: 14px;
              padding: 16px;
            }
          }
        `}
      </style>

    <div className={isMobile ? "w-full px-4 py-6 space-y-8" : "w-full max-w-3xl p-6 space-y-6"}>
      {/* SMS Notification Section */}
      <div className="space-y-4">
        <h3 className=" font-bold text-gray-700 dark:text-white">{t("sms_notification")}</h3>
        <div className="flex items-center space-x-3">
          <label className="form-check">
              <input
                type="checkbox"
                id="sms-disabled"
                checked={smsDisabled}
                onChange={(e) => setSmsDisabled(e.target.checked)}
              />
              <span className="custom-checkbox"></span>
              <span className="font-medium text-gray-500"> {t("do_not_send_confirmation_sms")} </span>
          </label>
        </div>
      </div>

      {/* Email Notification Section */}
      <div className="space-y-4">
        <h3 className=" font-bold text-gray-700 dark:text-white">{t("email_notification")}</h3>

        <div className="flex items-center space-x-3">
          <label className="form-check">
              <input
                type="checkbox"
                id="email-disabled"
                checked={emailDisabled}
                onChange={(e) => setEmailDisabled(e.target.checked)}
              />
              <span className="custom-checkbox"></span>
              <span className="font-medium text-gray-500"> {t("do_not_send_confirmation_email")} </span>              
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {/* Logo URL */}
          <div>
            <label className="block text-sm font-medium text-gray-500 dark:text-gray-300 mb-1">{t("logo_url")}</label>
            <input
              type="url"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="Please enter your own logo url"
              disabled={emailDisabled}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-[var(--brand-primary)] dark:bg-gray-700 dark:border-gray-600 dark:text-white disabled:bg-gray-100 disabled:text-gray-500 disabled:border-gray-200 dark:disabled:bg-gray-800 dark:disabled:text-gray-400 dark:disabled:border-gray-700 disabled:cursor-not-allowed"
            />
          </div>

          {/* Email Theme Color */}
          <div>
            <label className="block text-sm font-medium text-gray-500 dark:text-gray-300 mb-1">{t("email_theme_color")}</label>
            <div className="flex rounded-md border border-gray-300 dark:border-gray-600 overflow-hidden focus-within:ring-2 focus-within:ring-[var(--brand-primary)] focus-within:border-[var(--brand-primary)]">
              <input
                type="color"
                value={emailThemeColor}
                onChange={(e) => setEmailThemeColor(e.target.value)}
                disabled={emailDisabled}
                className="h-10 w-12 shrink-0 cursor-pointer border-0 bg-white p-1 disabled:bg-gray-200 dark:disabled:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-70"
              />
              <input
                type="text"
                value={emailThemeColor}
                onChange={(e) => setEmailThemeColor(e.target.value)}
                disabled={emailDisabled}
                className="flex-1 min-w-0 border-0 rounded-none px-3 py-2 focus:ring-0 focus:outline-none dark:bg-gray-700 dark:text-white font-mono text-sm disabled:bg-gray-100 disabled:text-gray-500 dark:disabled:bg-gray-800 dark:disabled:text-gray-400 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          {/* WL Base URL */}
          <div>
            <label className="block text-sm font-medium text-gray-500 dark:text-gray-300 mb-1">{t("wl_base_url")}</label>
            <input
              type="url"
              value={wlBaseUrl}
              onChange={(e) => setWlBaseUrl(e.target.value)}
              placeholder="https://..."
              disabled={emailDisabled}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-[var(--brand-primary)] dark:bg-gray-700 dark:border-gray-600 dark:text-white disabled:bg-gray-100 disabled:text-gray-500 disabled:border-gray-200 dark:disabled:bg-gray-800 dark:disabled:text-gray-400 dark:disabled:border-gray-700 disabled:cursor-not-allowed"
            />
          </div>

          {/* Sender Email */}
          <div>
            <label className="block text-sm font-medium text-gray-500 dark:text-gray-300 mb-1">{t("sender_email")}</label>
            <input
              type="email"
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
              disabled={emailDisabled}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-[var(--brand-primary)] dark:bg-gray-700 dark:border-gray-600 dark:text-white disabled:bg-gray-100 disabled:text-gray-500 disabled:border-gray-200 dark:disabled:bg-gray-800 dark:disabled:text-gray-400 dark:disabled:border-gray-700 disabled:cursor-not-allowed"
            />
          </div>

          {/* Subject Line Brand */}
          <div>
            <label className="block text-sm font-medium text-gray-500 dark:text-gray-300 mb-1">
              {t("subject_line_brand")}
            </label>
            <input
              type="text"
              value={subjectBrand}
              onChange={(e) => setSubjectBrand(e.target.value)}
              disabled={emailDisabled}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-[var(--brand-primary)] dark:bg-gray-700 dark:border-gray-600 dark:text-white disabled:bg-gray-100 disabled:text-gray-500 disabled:border-gray-200 dark:disabled:bg-gray-800 dark:disabled:text-gray-400 dark:disabled:border-gray-700 disabled:cursor-not-allowed"
            />
          </div>

          {/* Confirmation Line Brand */}
          <div>
            <label className="block text-sm font-medium text-gray-500 dark:text-gray-300 mb-1">
              {t("confirmation_line_brand")}
            </label>
            <input
              type="text"
              value={confirmationBrand}
              onChange={(e) => setConfirmationBrand(e.target.value)}
              disabled={emailDisabled}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-[var(--brand-primary)] dark:bg-gray-700 dark:border-gray-600 dark:text-white disabled:bg-gray-100 disabled:text-gray-500 disabled:border-gray-200 dark:disabled:bg-gray-800 dark:disabled:text-gray-400 dark:disabled:border-gray-700 disabled:cursor-not-allowed"
            />
          </div>

          {/* CC To - input-group */}
          <div>
            <label className="block text-sm font-medium text-gray-500 dark:text-gray-300 mb-1">{t("cc_to")}</label>
            <div className="flex flex-col sm:flex-row sm:rounded-md sm:border sm:border-gray-300 sm:dark:border-gray-600 sm:overflow-hidden sm:focus-within:ring-2 sm:focus-within:ring-[var(--brand-primary)] sm:focus-within:border-[var(--brand-primary)] gap-2 sm:gap-0 mb-2">
              <input
                type="email"
                value={newCcEmail}
                onChange={(e) => setNewCcEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCcEmail())}
                placeholder="Please enter email"
                disabled={emailDisabled}
                className="flex-1 min-w-0 px-3 py-2.5 sm:py-2 border border-gray-300 rounded-md sm:rounded-none sm:border-0 sm:border-r sm:border-gray-300 sm:dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] sm:focus:ring-0 dark:bg-gray-700 dark:text-white disabled:bg-gray-100 disabled:text-gray-500 dark:disabled:bg-gray-800 dark:disabled:text-gray-400 disabled:cursor-not-allowed"
              />
              <button
                type="button"
                onClick={addCcEmail}
                disabled={emailDisabled}
                className="w-full sm:w-auto sm:shrink-0 bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white px-4 py-2.5 sm:py-2 rounded-md sm:rounded-none border border-transparent sm:border-0 transition-colors font-medium disabled:bg-gray-300 disabled:text-gray-500 disabled:hover:bg-gray-300 dark:disabled:bg-gray-600 dark:disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                {t("add")}
              </button>
            </div>
            {ccEmails.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {ccEmails.map((email, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-3 py-1.5 rounded-md text-sm"
                  >
                    {email}
                    <button
                      type="button"
                      onClick={() => removeCcEmail(email)}
                      disabled={emailDisabled}
                      className="text-gray-400 hover:text-red-500 transition-colors ml-0.5 leading-none disabled:text-gray-300 disabled:cursor-not-allowed disabled:hover:text-gray-300"
                      aria-label="Remove"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Signature Name */}
          <div>
            <label className="block text-sm font-medium text-gray-500 dark:text-gray-300 mb-1">{t("signature_name")}</label>
            <input
              type="text"
              value={signatureName}
              onChange={(e) => setSignatureName(e.target.value)}
              disabled={emailDisabled}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-[var(--brand-primary)] dark:bg-gray-700 dark:border-gray-600 dark:text-white disabled:bg-gray-100 disabled:text-gray-500 disabled:border-gray-200 dark:disabled:bg-gray-800 dark:disabled:text-gray-400 dark:disabled:border-gray-700 disabled:cursor-not-allowed"
            />
          </div>

          {/* Signature Mail */}
          <div>
            <label className="block text-sm font-medium text-gray-500 dark:text-gray-300 mb-1">{t("signature_email")}</label>
            <input
              type="email"
              value={signatureMail}
              onChange={(e) => setSignatureMail(e.target.value)}
              disabled={emailDisabled}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-[var(--brand-primary)] dark:bg-gray-700 dark:border-gray-600 dark:text-white disabled:bg-gray-100 disabled:text-gray-500 disabled:border-gray-200 dark:disabled:bg-gray-800 dark:disabled:text-gray-400 dark:disabled:border-gray-700 disabled:cursor-not-allowed"
            />
          </div>

          {/* Signature Phone */}
          <div>
            <label className="block text-sm font-medium text-gray-500 dark:text-gray-300 mb-1">{t("signature_phone")}</label>
            <input
              type="tel"
              value={signaturePhone}
              onChange={(e) => setSignaturePhone(e.target.value)}
              disabled={emailDisabled}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-[var(--brand-primary)] dark:bg-gray-700 dark:border-gray-600 dark:text-white disabled:bg-gray-100 disabled:text-gray-500 disabled:border-gray-200 dark:disabled:bg-gray-800 dark:disabled:text-gray-400 dark:disabled:border-gray-700 disabled:cursor-not-allowed"
            />
          </div>
        </div>
      </div>

      {/* Bottom Options */}
      <div className={`form-container ${emailDisabled ? "opacity-70" : ""}`}>
          <div className="form-box">
            <label className="form-check">
              <input
                type="checkbox"
                checked={showPrice}
                onChange={(e) => setShowPrice(e.target.checked)}
                disabled={emailDisabled}
              />
              <span className="custom-checkbox"></span>
               {t("show_price")}
            </label>

            <label className="form-check">
              <input
                type="checkbox"
                id="cc-admin"
                checked={ccAdmin}
                onChange={(e) => setCcAdmin(e.target.checked)}
                disabled={emailDisabled}
              />
              <span className="custom-checkbox"></span>
              {t("cc_admin")}
            </label>

            <label className="form-check">
              <input
                type="checkbox"
                id="show-cancellation"
                checked={showCancellationTerms}
                onChange={(e) => setShowCancellationTerms(e.target.checked)}
                disabled={emailDisabled}
              />
              <span className="custom-checkbox"></span>
              {t("show_cancellation_terms")}
            </label>
          </div>
      </div>

      {/* Save Button */}
      <div className="pt-4">
        <button
          type="button"
          onClick={handleSave}
          className="w-full sm:w-auto bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium py-3 sm:py-2 px-6 rounded-md transition-colors"
        >
          {loading ? tGeneric("saving") : tGeneric("save")}
        </button>
      </div>
    </div>
   </>
  )
}
