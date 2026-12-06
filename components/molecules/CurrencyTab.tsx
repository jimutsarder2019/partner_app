"use client";

import { useState, useEffect } from "react";
import { currencies } from "../../data/common_currencies";
import Multiselect from "multiselect-react-dropdown";
import { Select } from "@mantine/core";
import { callApi } from "../../lib/callApi";
import { useIsMobile } from "@/hooks/use-mobile";
import { useTranslations } from "next-intl";
import { useCreateNotes } from "@/hooks/use-create-notes";
import { Notifications } from "@mantine/notifications";

export interface Currency {
  id?: number | undefined;
  name?: string | undefined;
}

export interface Language {
  id?: number | undefined;
  name?: string | undefined;
}

export interface CurrencyList {
  number?: number | undefined;
  code?: string | undefined;
  name?: string | undefined;
}

interface CurrencyTabProps {
  account: any;
}

export function CurrencyTab({ account }: CurrencyTabProps) {
  const t = useTranslations("currency");
  const tGeneric = useTranslations("generic");
  const isMobile = useIsMobile();
  const [currencyList, setCurrencyList] = useState([]);
  const [preSelectedCurrencies, setPreSelectedCurrencies] = useState([]);
  const [preSelectedLanguages, setPreSelectedLanguages] = useState([]);
  const [selectedCurrencyCode, setSelectedCurrencyCode] = useState([]);
  const [selectedLanguage, setSelectedLanguage] = useState([]);
  const [preSelectedDefaultCurrencies, setPreSelectedDefaultCurrencies] =
    useState([]);
  const [preSelectedDefaultLanguages, setPreSelectedDefaultLanguages] =
    useState([]);
  const [defaultCurrency, setDefaultCurrency] = useState<string | null>(null);
  const [defaultLanguage, setDefaultLanguage] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const languageList = [
    { id: "eng", name: "English" },
    { id: "zho", name: "Chinese" },
    { id: "ara", name: "Arabic" },
    { id: "fra", name: "French" },
    { id: "ita", name: "Italian" },
    { id: "jpn", name: "Japanese" },
    { id: "por", name: "Portuguese" },
    { id: "spa", name: "Spanish" },
    { id: "tur", name: "Turkish" },
    { id: "viet", name: "Vietnamese" },
  ];

  const handleSave = () => {
    setLoading(true);
    let data = {
      allowedCurrencies: selectedCurrencyCode,
      defaultCurrency: defaultCurrency,
    };

    let langData = {
      allowedLanguages: selectedLanguage,
      defaultLanguage: defaultLanguage,
    };

    const jsonData = JSON.stringify(data)
      .replace(/"'/g, '"')
      .replace(/'"/g, '"')
      .replace(/'/g, '"')
      .replace(/\[/g, "%5B")
      .replace(/\]/g, "%5D")
      .replace(/\{/g, "%7B")
      .replace(/\}/g, "%7D")
      .replace(/\:/g, "%3A")
      .replace(/\@/g, "%40");

    const jsonLangData = JSON.stringify(langData)
      .replace(/"'/g, '"')
      .replace(/'"/g, '"')
      .replace(/'/g, '"')
      .replace(/\[/g, "%5B")
      .replace(/\]/g, "%5D")
      .replace(/\{/g, "%7B")
      .replace(/\}/g, "%7D")
      .replace(/\:/g, "%3A")
      .replace(/\@/g, "%40");

    updateCurrency({
      sql: 134679406,
      config: jsonData,
      account_id: account?.b2bpartner_id,
      version: "1.3",
      settings_type: "currency",
    });

    updateCurrency({
      sql: 134679406,
      config: jsonLangData,
      account_id: account?.b2bpartner_id,
      version: "1.3",
      settings_type: "language",
    });
  };

  const updateCurrency = async ({
    sql,
    config,
    account_id,
    version,
    settings_type,
  }: {
    sql: number;
    config: any;
    account_id: number;
    version: any;
    settings_type: string;
  }) => {
    try {
      const params = {
        sql,
        config,
        account_id,
        version,
        settings_type,
      };
      const result: any = await callApi(params);
      if (result) {
        if (params.settings_type == "currency") {
          setLoading(false);
          await useCreateNotes(
            `Currency and Language (Account Id: ${params?.account_id}) is updated`,
          );
          Notifications.show({
            title: "Info",
            message: "Currency and Language updated successfully!",
            color: "green",
          });
        }
      }
    } catch (error) {
      setLoading(false);
      //TODO::
    }
  };

  const onSelectRemove = (selectedList: any) => {
    const _notMatched: any = preSelectedDefaultCurrencies.filter(
      (l1: any) =>
        !selectedList.some((l2: any) => l2.id === parseInt(l1.value)),
    );
    setPreSelectedCurrencies(selectedList);
    const _data: any = selectedList.map((item: Currency) => ({
      value: `${item.id}`,
      label: `${item.name}`,
    }));
    setPreSelectedDefaultCurrencies(_data);
    const _currencyCodes = selectedList.map((obj: Currency) => obj.id);
    setSelectedCurrencyCode(_currencyCodes);
    const curr = _notMatched?.[0]?.value || "";
    if (selectedList.length === 0) {
      setDefaultCurrency("");
    }
    if (defaultCurrency === curr) {
      setDefaultCurrency(selectedList?.[0]?.id || "");
    }
  };

  const onSelectRemoveLanguage = (selectedList: any) => {
    const notMatched: any = preSelectedDefaultLanguages.filter(
      (l1: any) => !selectedList.some((l2: any) => l2.id === l1.value),
    );
    setPreSelectedLanguages(selectedList);
    const _data: any = selectedList.map((item: Language) => ({
      value: `${item.id}`,
      label: `${item.name}`,
    }));
    setPreSelectedDefaultLanguages(_data);
    const _languages = selectedList.map((obj: Language) => obj.id);
    setSelectedLanguage(_languages);
    const lang = notMatched?.[0]?.value || "";
    if (selectedList.length === 0) {
      setDefaultLanguage("");
    }
    if (defaultLanguage === lang) {
      setDefaultLanguage(selectedList?.[0]?.id || "");
    }
  };

  useEffect(() => {
    const _currencyList: any = currencies.map((item: CurrencyList) => ({
      id: item.number,
      name: `${item.code} - ${item.name}`,
    }));
    setCurrencyList(_currencyList);
    const getPreSelectedCurrencyList = async ({
      sql,
      version,
      account_id,
    }: {
      sql: number;
      version: any;
      account_id: number;
    }) => {
      try {
        const params = {
          sql,
          version,
          account_id,
        };
        const result = await callApi(params);
        if (typeof result.json != "undefined") {
          const parseJsonData = JSON.parse(result.json);
          if (typeof parseJsonData.currency != "undefined") {
            const _preSelectedCurrencyCode =
              parseJsonData.currency.allowedCurrencies;
            const _preSelectedDefaultCur =
              parseJsonData.currency.defaultCurrency;
            setSelectedCurrencyCode(_preSelectedCurrencyCode);
            const _preSelectedCurrencyList = _currencyList.filter(
              (item1: Currency) =>
                _preSelectedCurrencyCode.some(
                  (item2: any) => item1["id"] === item2,
                ),
            );
            setPreSelectedCurrencies(_preSelectedCurrencyList);
            const _preSelectedCurrencyListData: any =
              _preSelectedCurrencyList.map((item: Currency) => ({
                value: `${item.id}`,
                label: `${item.name}`,
              }));
            setPreSelectedDefaultCurrencies(_preSelectedCurrencyListData);
            setDefaultCurrency(_preSelectedDefaultCur);
          }

          if (typeof parseJsonData.language != "undefined") {
            const _preSelectedLanguage =
              parseJsonData.language?.allowedLanguages;
            const _preSelectedDefaultLang =
              parseJsonData.language?.defaultLanguage;
            const _preSelectedLanguageList: any = languageList.filter(
              (item1: any) =>
                _preSelectedLanguage.some(
                  (item2: any) => item1["id"] === item2,
                ),
            );
            setSelectedLanguage(_preSelectedLanguage);
            setPreSelectedLanguages(_preSelectedLanguageList);
            const _preSelectedLanguageListData: any =
              _preSelectedLanguageList.map((item: Language) => ({
                value: `${item.id}`,
                label: `${item.name}`,
              }));
            setPreSelectedDefaultLanguages(_preSelectedLanguageListData);
            setDefaultLanguage(_preSelectedDefaultLang);
          }
        }
      } catch (error) {
        //TODO::
      }
    };
    getPreSelectedCurrencyList({
      sql: 134679407,
      version: "1.0",
      account_id: account?.b2bpartner_id,
    });
  }, [currencies]);

  return (
    <>
      <style>
        {`          
          .multiSelectContainer li:hover {
            background:#FFFFFF !important;
            color: var(--brand-primary) !important;
          }
          
          input[type="checkbox"] {
            appearance: none;
            -webkit-appearance: none;
            border: 2px solid var(--brand-primary);
            width: 20px;
            height: 20px;
            border-radius: 4px;
            position: relative;
            cursor: pointer;
            top:4px;
          }

          input[type="checkbox"]:checked {
            background-color: var(--brand-secondary);
            border-color: var(--brand-primary);
            color: #000000 !important;
          }

          input[type="checkbox"]:checked::after {
            content: '';
            display: block;
            width: 6px;
            height: 12px;
            border: solid #000000;
            border-width: 0 2px 2px 0;
            transform: rotate(45deg);
            position: absolute;
            top: 2px;
            left: 6px;
          }
          .closeIcon {
            content: url('../../images/close-icon.svg');
            width: 16px !important;
            height: 16px !important;
          }
        `}
      </style>
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
            Currency
          </h3>
          <h3 className="text-md font-medium text-gray-900 dark:text-white mb-3">
            {t("available_currencies")}
          </h3>
          <div className="text-gray-600 dark:text-gray-400">
            <Multiselect
              keepSearchTerm={false}
              placeholder={t("usable_currencies")}
              options={currencyList}
              selectedValues={preSelectedCurrencies}
              onSelect={onSelectRemove}
              onRemove={onSelectRemove}
              displayValue="name"
              showCheckbox={true}
              avoidHighlightFirstOption={true}
              style={{
                chips: {
                  background: "var(--brand-secondary)",
                  color: "#000000",
                  borderRadius: "5px",
                  padding: "5px 10px",
                  border: "1px solid var(--brand-primary)",
                },
                multiselectContainer: {
                  width: isMobile ? "100%" : "50%",
                },
              }}
            />
          </div>
        </div>
        <div>
          <h3 className="text-md font-medium text-gray-900 dark:text-white mb-3">
            {t("default_currency")}
          </h3>
          <Select
            placeholder={t("please_select_default_currency")}
            data={preSelectedDefaultCurrencies}
            value={defaultCurrency}
            onChange={setDefaultCurrency}
            styles={{
              wrapper: { width: isMobile ? `100%` : `50%` },
              input: { height: `42px` },
            }}
          />
        </div>
      </div>
      <div className="space-y-6 mt-6">
        <div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
            Language
          </h3>
          <h3 className="text-md font-medium text-gray-900 dark:text-white mb-3">
            Available Language
          </h3>
          <div className="text-gray-600 dark:text-gray-400">
            <Multiselect
              keepSearchTerm={false}
              placeholder="Usable Language"
              options={languageList}
              selectedValues={preSelectedLanguages}
              onSelect={onSelectRemoveLanguage}
              onRemove={onSelectRemoveLanguage}
              displayValue="name"
              showCheckbox={true}
              avoidHighlightFirstOption={true}
              style={{
                chips: {
                  background: "var(--brand-secondary)",
                  color: "#000000",
                  borderRadius: "5px",
                  padding: "5px 10px",
                  border: "1px solid var(--brand-primary)",
                },
                multiselectContainer: {
                  width: isMobile ? "100%" : "50%",
                },
              }}
            />
          </div>
        </div>
        <div>
          <h3 className="text-md font-medium text-gray-900 dark:text-white mb-3">
            Default Language
          </h3>
          <Select
            placeholder={t("please_select_default_currency")}
            data={preSelectedDefaultLanguages}
            value={defaultLanguage}
            onChange={setDefaultLanguage}
            styles={{
              wrapper: { width: isMobile ? `100%` : `50%` },
              input: { height: `42px` },
            }}
          />
        </div>
        <div className={!isMobile ? `pt-4` : ``}>
          <button
            style={{ cursor: `pointer`, width: isMobile ? `100%` : `` }}
            onClick={handleSave}
            className="bg-orange-500 hover:bg-orange-600 text-white font-medium py-2 px-6 rounded-md transition-colors"
          >
            {loading ? tGeneric("saving") : tGeneric("save")}
          </button>
        </div>
      </div>
    </>
  );
}
