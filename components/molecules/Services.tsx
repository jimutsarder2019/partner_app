import React, { useState, useEffect } from "react";
import { Grid, Alert } from "@mantine/core";
import { IconInfoCircle } from "@tabler/icons-react";
import { callApi } from "../../lib/callApi";
import { useTranslations } from "next-intl";
import { useIsMobile } from "@/hooks/use-mobile";
import { useCreateNotes } from "@/hooks/use-create-notes";

export interface ServiceListType {
  service: Service[];
}

export interface Service {
  id?: string;
  label?: string;
}

interface CurrencyTabProps {
  account: any;
}

export function Services({ account }: CurrencyTabProps) {
  const t = useTranslations("service");
  const tGeneric = useTranslations("generic");
  const isMobile = useIsMobile();
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isUsingDefaults, setIsUsingDefaults] = useState(false);

  const vechicle_classes: ServiceListType["service"] = [
    { id: "Sedan", label: t("Sedan") },
    { id: "Minivans and SUVs", label: t("Minivan and SUV") },
    { id: "SUV", label: t("SUV") },
    { id: "Black", label: t("Black") },
    { id: "Stretch Limousine", label: t("Stretch Limousine") },
    { id: "Minibus", label: t("Minibus") },
    { id: "Buses", label: t("Bus") },
    { id: "Shared Shuttle", label: t("Shared Shuttle") },
  ];

  const services: ServiceListType["service"] = [
    { id: "Child seat service", label: t("Child seat service") },
    { id: "Meet & Greet service", label: t("Meet & Greet service") },
  ];

  const handleClassCheckboxChange = (event: any) => {
    const value: any = event.target.value;
    if (selectedClasses.includes(value)) {
      setSelectedClasses(selectedClasses.filter((item) => item !== value));
    } else {
      setSelectedClasses([...selectedClasses, value]);
    }
  };

  const handleServiceCheckboxChange = (event: any) => {
    const value: any = event.target.value;
    if (selectedServices.includes(value)) {
      setSelectedServices(selectedServices.filter((item) => item !== value));
    } else {
      setSelectedServices([...selectedServices, value]);
    }
  };

  const handleSubmit = (event: any) => {
    setLoading(true);
    event.preventDefault();
    let data = {
      classes: selectedClasses,
      services: selectedServices,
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

    updateService({
      sql: 134679406,
      config: jsonData,
      account_id: account?.b2bpartner_id,
      version: "1.3",
      settings_type: "service",
    });
  };

  const updateService = async ({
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
      const result = await callApi(params);
      if (result) {
        setLoading(false);
        setIsUsingDefaults(false);
        await useCreateNotes(
          `Service (Account Id: ${params?.account_id}) is updated`,
        );
      }
    } catch (error) {
      setLoading(false);
      //TODO::
    }
  };

  useEffect(() => {
    const getPreSelectedServiceList = async ({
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
        console.log("result", result);
        if (typeof result.json != "undefined") {
          const parseJsonData = JSON.parse(result.json);
          console.log("parseJsonData", parseJsonData);
          if (parseJsonData.service != "undefined") {
            const _preSelectedService = parseJsonData.service.services;
            const _preSelectedClass = parseJsonData.service.classes;
            _preSelectedClass.length > 0 && setSelectedClasses(_preSelectedClass);
            _preSelectedService.length > 0 && setSelectedServices(_preSelectedService);
          } else {
            setSelectedClasses(['Sedan', 'Minivans and SUVs', 'SUV', 'Black', 'Stretch Limousine', 'Minibus', 'Buses', 'Shared Shuttle']);
            setSelectedServices(['Child seat service', 'Meet & Greet service']);
            setIsUsingDefaults(true);
          }
        } else {
          setSelectedClasses(['Sedan', 'Minivans and SUVs', 'SUV', 'Black', 'Stretch Limousine', 'Minibus', 'Buses', 'Shared Shuttle']);
          setSelectedServices(['Child seat service', 'Meet & Greet service']);
          setIsUsingDefaults(true);
        }
      } catch (error) {
        //TODO::
      }
    };
    getPreSelectedServiceList({
      sql: 134679407,
      version: "1.0",
      account_id: account?.b2bpartner_id,
    });
  }, []);

  return (
    <>
      <style>
        {`          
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
        `}
      </style>
      <form onSubmit={handleSubmit}>
        {isUsingDefaults && (
          <Alert
            icon={<IconInfoCircle size={16} />}
            color="orange"
            variant="light"
            mb="md"
          >
            {t("default_services_notice")}
          </Alert>
        )}
        <h3 style={{ marginBottom: `25px` }}>
          <strong>{t("Available Vehicle Classes")}</strong>
        </h3>

        <Grid>
          {vechicle_classes.map((option: Service) => (
            <Grid.Col span={{ base: 12, md: 3, lg: 3 }}>
              <div key={option.id}>
                <input
                  type="checkbox"
                  id={option.id}
                  value={option.id}
                  onChange={handleClassCheckboxChange}
                  checked={selectedClasses.includes(option.id || "")}
                />
                <label style={{ marginLeft: `5px` }} htmlFor={option.id}>
                  {option.label}
                </label>
              </div>
            </Grid.Col>
          ))}
        </Grid>

        <h3 style={{ marginTop: `25px`, marginBottom: `25px` }}>
          <strong>{t("Available Services")}</strong>
        </h3>

        <Grid>
          {services.map((option: Service) => (
            <Grid.Col span={{ base: 12, md: 12, lg: 12 }}>
              <div key={option.id}>
                <input
                  type="checkbox"
                  id={option.id}
                  value={option.id}
                  onChange={handleServiceCheckboxChange}
                  checked={selectedServices.includes(option.id || "")}
                />
                <label style={{ marginLeft: `5px` }} htmlFor={option.id}>
                  {option.label}
                </label>
              </div>
            </Grid.Col>
          ))}
        </Grid>
        <button
          style={{
            marginTop: `25px`,
            cursor: `pointer`,
            width: isMobile ? `100%` : "",
          }}
          type="submit"
          className="bg-orange-500 hover:bg-orange-600 text-white font-medium py-2 px-6 rounded-md transition-colors"
        >
          {loading ? tGeneric("saving") : tGeneric("save")}
        </button>
      </form>
    </>
  );
}
