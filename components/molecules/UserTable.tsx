"use client";
import { useIsMobile } from "@/hooks/use-mobile";
import { User } from "@/lib/types/users";
import {
  Badge,
  Button,
  Center,
  Group,
  LoadingOverlay,
  Stack,
  Table,
  Text,
} from "@mantine/core";
import { RiPencilFill } from "react-icons/ri";
import { useTranslations } from "next-intl";
import { GoDotFill } from "react-icons/go";
import UserTableAccounts from "./UserTableAccounts";

interface UserTableProps {
  users: Partial<User>[];
  onEditUser: (user: Partial<User>) => void;
  loading?: boolean;
  error?: boolean;
}

export function UserTable({
  users,
  onEditUser,
  loading = false,
  error = false,
}: UserTableProps) {
  const t = useTranslations("users");
  const isMobile = useIsMobile();
  // The API is already paginated (returns only the current page's rows),
  // so render the users as received rather than re-slicing by page.
  const usersToDisplay = users;
  // Show loading state
  if (loading) {
    return (
      <div style={{ position: `relative`, minHeight: 200 }}>
        <LoadingOverlay visible={loading} />
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <Center py="xl">
        <Stack align="center" gap="md">
          <Text c="dimmed" size="lg">
            {t("no_data_available")}
          </Text>
          <Text c="dimmed" size="sm">
            {t("please_try_again_later")}
          </Text>
        </Stack>
      </Center>
    );
  }

  // Show empty state
  if (!users || users.length === 0) {
    return (
      <Center py="xl">
        <Stack align="center" gap="md">
          <Text c="dimmed" size="lg">
            {t("no_users_found")}
          </Text>
        </Stack>
      </Center>
    );
  }

  return (
    <div
      style={{
        overflowX: isMobile ? "auto" : "hidden",
        borderCollapse: "collapse",
        borderRadius: "8px",
      }}
    >
      <Table
        highlightOnHover
        withTableBorder
        miw={isMobile ? 700 : undefined}
        styles={{
          table: {
            backgroundColor: "white",
          },
          thead: {
            backgroundColor: "#f8f9fa",
          },
          th: {
            fontSize: "12px",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            color: "#6b7280",
            padding: "12px 24px",
            backgroundColor: "#DDDDDD",
          },
          td: {
            padding: "16px 24px",
            fontSize: "14px",
          },
          tr: {
            "&:hover": {
              backgroundColor: "#f9fafb",
            },
          },
        }}
      >
        <Table.Thead>
          <Table.Tr>
            <Table.Th>{t("user_details")}</Table.Th>
            <Table.Th>{t("role")}</Table.Th>
            <Table.Th>{t("account_access")}</Table.Th>
            <Table.Th>{t("edit")}</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {usersToDisplay.map((user, index) => (
            <Table.Tr key={user.person_id || index}>
              <Table.Td>
                <Stack gap={4}>
                  <Text size="sm" fw={500} c="dark">
                    {user.first_name} {user.last_name}
                  </Text>
                  <Text size="sm" c="dimmed">
                    {user.email}
                  </Text>
                  <Text size="sm" c="dimmed">
                    {user.cell_phone}
                  </Text>
                </Stack>
              </Table.Td>
              <Table.Td>
                <Stack gap={8}>
                  {user.is_defualt_admin === 1 ? (
                    <Badge
                      color="orange"
                      variant="light"
                      radius="4px"
                      size="sm"
                      style={{ width: "fit-content" }}
                    >
                      {t("default_admin")}
                    </Badge>
                  ) : (
                    <Group gap={4}>
                      {user?.roles?.map((role, index) =>
                        role.role_name ? (
                          <Badge
                            key={index}
                            color="orange"
                            variant="light"
                            radius="4px"
                            size="sm"
                            style={{ width: "fit-content" }}
                          >
                            {role.role_name}
                          </Badge>
                        ) : null,
                      )}
                    </Group>
                  )}
                  <Group gap={4}>
                    <GoDotFill
                      size={12}
                      color={
                        user.status === 1 || user.is_defualt_admin === 1
                          ? "#10B981"
                          : "#6B7280"
                      }
                    />
                    <Text size="xs">
                      {user.status === 1 || user.is_defualt_admin === 1
                        ? t("active")
                        : t("inactive")}
                    </Text>
                  </Group>
                </Stack>
              </Table.Td>
              <Table.Td>
                {user?.b2baccounts ? (
                  <UserTableAccounts accounts={user?.b2baccounts} />
                ) : (
                  <Text size="sm" c="dimmed">
                    -
                  </Text>
                )}
              </Table.Td>
              <Table.Td>
                <Button
                  variant="outline"
                  color="orange"
                  radius="8px"
                  size="sm"
                  leftSection={<RiPencilFill size={14} />}
                  onClick={() => onEditUser(user)}
                  styles={{
                    root: {
                      borderColor: "var(--brand-primary)",
                      color: "var(--brand-primary)",
                      "&:hover": {
                        backgroundColor: "#fed7aa",
                        borderColor: "#ea580c",
                        color: "#ea580c",
                      },
                    },
                  }}
                >
                  {t("edit")}
                </Button>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </div>
  );
}
