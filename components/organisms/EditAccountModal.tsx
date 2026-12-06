"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import useGetLocation from "@/hooks/use-get-location";
import { countries } from "@/data/countries_list";
import Loading from "@/shared/components/loading";
import { useEditAccount } from "@/hooks/use-accounts";
import { useNotification } from "@/shared/hooks";
import { useTranslations } from "next-intl";
import { useIsMobile } from "@/hooks/use-mobile";
import { useCreateNotes } from "@/hooks/use-create-notes";

interface EditAccountModalProps {
  account: any;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedAccount: any) => void;
}

export function EditAccountModal({
  account,
  isOpen,
  onClose,
  onSave,
}: EditAccountModalProps) {
  const [addressSource, setAddressSource] = useState<"api" | "input">("input");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    formatted_address: "",
    country: "",
    town: "",
    postal_code: "",
    tax_number: "",
    countryCode: "",
  });
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const t = useTranslations("accounts");
  const tGeneric = useTranslations("generic");
  const [pageReady, setPageReady] = useState(true);
  const [saveBtn, setSaveBtn] = useState("save");
  const isMobile = useIsMobile();

  const getLocation = async (
    input: string,
    type: "place" | "address" | "both"
  ) => {
    try {
      const location = await useGetLocation(input, type);

      if (type === "address" || type === "both") {
        const locationData = location.place_detail.result;
        let addressComponents = locationData.address_components;
        let formattedAddress = locationData.formatted_address;
        let streetNumber = "";
        let streetName = "";
        let streetType = "";
        let country = "";
        let town = "";
        let postalCode = "";
        let region = "";

        for (const component of addressComponents) {
          if (component.types.includes("street_number")) {
            streetNumber = component.long_name;
          } else if (component.types.includes("route")) {
            streetName = component.long_name;
          } else if (component.types.includes("street_address")) {
            streetType = component.long_name;
          } else if (component.types.includes("country")) {
            country = component.long_name;
          } else if (
            component.types.includes("locality") ||
            component.types.includes("administrative_area_level_2")
          ) {
            town = component.long_name;
          } else if (component.types.includes("postal_code")) {
            postalCode = component.long_name;
          } else if (component.types.includes("administrative_area_level_1")) {
            region = component.long_name;
          }
        }
        const foundCountry = countries.find(
          (singleCountry) => singleCountry.name === country
        );
        let countryCode = foundCountry ? foundCountry.country : "";

        if (
          country === "United States of America"
            ? (country = country.split(" ").slice(0, 2).join(" "))
            : null
        )
          if (country === "Türkiye") {
            country = "Turkey";
          }

        let newAddressData = {
          formatted_address: formattedAddress,
          street_number: streetNumber,
          street_name: streetName,
          street_type: streetType,
          region,
          postal_code: postalCode,
          town,
          country,
          lat: locationData.geometry.location.lat,
          lng: locationData.geometry.location.lng,
          countryCode,
          place_name: locationData.name,
          google_place_id: locationData.place_id,
        };

        setAddressSource("api");

        setFormData((prev) => ({
          ...prev,
          ...newAddressData,
        }));
      }

      if (type === "place") {
        let placePredictions = location.predictions;
        setSuggestions(placePredictions.predictions || []);
      }

      setPageReady(true);
    } catch (error) {
      setPageReady(true);
    }
  };

  useEffect(() => {
    if (account) {
      setFormData({
        name: account.name || "",
        formatted_address: account.formatted_address || "",
        country: account.country || "",
        town: account.city || account.town || "",
        postal_code: account.postal_code || "",
        tax_number: account.tax_number || "",
        countryCode: account.countryCode || "",
      });

      if (account.formatted_address) {
        setAddressSource("api");
        setPageReady(false);
        getLocation(account.formatted_address || "", "both");
      }
    }
  }, [account]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (addressSource === "input")
        setDebouncedSearchTerm(formData.formatted_address);
    }, 1000);

    return () => {
      clearTimeout(timer);
    };
  }, [formData.formatted_address]);

  useEffect(() => {
    if (debouncedSearchTerm) {
      getLocation(debouncedSearchTerm, "place");
    }
  }, [debouncedSearchTerm]);

  const handleInputChange = (field: string, value: any) => {
    if (field === "formatted_address") {
      setAddressSource("input");
      setSuggestions([]);
    }
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    setSaveBtn("saving");
    const updatedAccount = {
      ...account,
      ...formData,
    };
    const message = await useEditAccount(updatedAccount);
    message.status === "success"
      ? useNotification().showSuccess("Account updated successfully")
      : useNotification().showError(
          "An error occurred while updating the account"
        );
    if (message.status === "success") {
      console.log(`Account ${account?.id} is updated`);
      await useCreateNotes(`Account ${account?.id} is updated`);
    }
    onSave(updatedAccount);
    setSaveBtn("save");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 bg-gray-800/70 flex ${
        isMobile ? "items-end" : "items-center"
      } justify-center z-50`}
    >
      {pageReady ? (
        <div
          className={`bg-white dark:bg-gray-800 rounded-lg shadow-xl w-[592px] ${
            !isMobile ? "mx-4" : "mt-4 overflow-y-scroll mx-0"
          }`}
          style={isMobile ? { maxHeight: "80%" } : { height: `auto` }}
        >
          {/* Modal Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              {t("edit_account")}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X size={20} />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-6 space-y-4">
            {/* Account Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t("account_name")} *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder={t("placeholder_name")}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              />
            </div>

            {/* Address */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t("address")} *
              </label>
              <input
                type="text"
                value={formData.formatted_address}
                onChange={(e) =>
                  handleInputChange("formatted_address", e.target.value)
                }
                placeholder={t("placeholder_address")}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              />
              <div className="relative">
                {suggestions.length > 0 && (
                  <ul className="absolute z-10 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 w-full mt-1 max-h-48 overflow-y-auto rounded-md shadow-lg">
                    {suggestions.map((suggestion) => (
                      <li
                        key={suggestion.place_id}
                        onClick={() => {
                          setSuggestions([]);
                          getLocation(suggestion.place_id, "address");
                        }}
                        className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer"
                      >
                        {suggestion.description}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Country */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t("country")} *
              </label>
              <input
                type="text"
                value={`${formData.country}, ${formData.countryCode}`}
                onChange={(e) => handleInputChange("country", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-gray-200 dark:bg-gray-700 dark:text-white"
                disabled
              />
            </div>

            {/* City */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t("city")}
              </label>
              <input
                type="text"
                value={formData.town}
                onChange={(e) => handleInputChange("town", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              />
            </div>

            {/* Postal Code */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t("postal_code")}
              </label>
              <input
                type="text"
                value={formData.postal_code}
                onChange={(e) =>
                  handleInputChange("postal_code", e.target.value)
                }
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              />
            </div>

            {/* Tax Number */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t("tax_number")}
              </label>
              <input
                type="text"
                value={formData.tax_number}
                onChange={(e) =>
                  handleInputChange("tax_number", e.target.value)
                }
                placeholder={t("placeholder_tax_number")}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>

          {/* Modal Footer */}
          <div className="p-6 flex justify-end">
            <button
              onClick={handleSave}
              style={{ fontWeight: 600 }}
              className="w-[120px] bg-orange-500 hover:bg-orange-600 text-white py-2 px-4 rounded-md transition-colors"
            >
              {tGeneric(saveBtn)}
            </button>
          </div>
        </div>
      ) : (
        <Loading />
      )}
    </div>
  );
}
