"use client";

import { AccountDropdown } from "@/components/organisms/AccountDropdown";
import { Box, Button, Grid, Group, Stack, TextInput } from "@mantine/core";
import { RotateCcw, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

interface UsersFiltersProps {
  filters: {
    name: string;
    email: string;
    phone: string;
    account: string;
  };
  onFiltersChange: (filters: {
    name: string;
    email: string;
    phone: string;
    account: string;
  }) => void;
  onSearch: () => void;
  onReset: () => void;
}

export function UsersFilters({
  filters,
  onFiltersChange,
  onSearch,
  onReset,
}: UsersFiltersProps) {
  const t = useTranslations("users");
  const [accountDropdownKey, setAccountDropdownKey] = useState(0);

  const handleInputChange = (field: string, value: string) => {
    onFiltersChange({
      ...filters,
      [field]: field === "account" ? JSON.parse(value)?.b2bpartner_id : value,
    });
  };

  const handleReset = () => {
    onReset();
    setAccountDropdownKey((key) => key + 1);
  };

  return (
    <Box bg="white" p="md">
      <Stack gap="md">
        <Grid>
          <Grid.Col span={{ base: 12, md: 3 }}>
            <TextInput
              label={t("name")}
              value={filters.name}
              radius="md"
              onChange={(e) => handleInputChange("name", e.currentTarget.value)}
              placeholder={t("placeholder_name")}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 3 }}>
            <TextInput
              label={t("email")}
              value={filters.email}
              radius="md"
              onChange={(e) =>
                handleInputChange("email", e.currentTarget.value)
              }
              placeholder={t("placeholder_email")}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 3 }}>
            <TextInput
              label={t("phone")}
              value={filters.phone}
              radius="md"
              onChange={(e) =>
                handleInputChange("phone", e.currentTarget.value)
              }
              placeholder={t("placeholder_phone")}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 3 }}>
            <AccountDropdown
              key={accountDropdownKey}
              height="36px"
              radius="8px"
              borderColor="gray.5"
              label={t("account")}
              valueType="account"
              onChange={(value) =>
                handleInputChange(
                  "account",
                  typeof value === "string" ? value : JSON.stringify(value),
                )
              }
            />
          </Grid.Col>
        </Grid>

        <Group gap="sm">
          <Button
            leftSection={<Search size={16} />}
            onClick={onSearch}
            color="orange"
            radius="8px"
            styles={{
              root: {
                backgroundColor: "var(--brand-primary)",
                "&:hover": {
                  backgroundColor: "#ea580c",
                },
              },
            }}
          >
            {t("search")}
          </Button>
          <Button
            leftSection={<RotateCcw size={16} />}
            onClick={handleReset}
            variant="outline"
            color="orange.5"
            radius="8px"
            styles={{
              root: {
                borderColor: "orange.5",
                color: "orange.5",
                "&:hover": {
                  backgroundColor: "#f9fafb",
                  borderColor: "orange.5",
                },
              },
            }}
          >
            {t("reset")}
          </Button>
        </Group>
      </Stack>
    </Box>
  );
}
