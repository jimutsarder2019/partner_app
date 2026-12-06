"use client";

import { Box, Button, Group, Text } from "@mantine/core";
import { useTranslations } from "next-intl";

interface UsersPaginationProps {
  currentPage: number;
  totalPages: number;
  onPrevPage: () => void;
  onNextPage: () => void;
}

export function UsersPagination({
  currentPage,
  totalPages,
  onPrevPage,
  onNextPage,
}: UsersPaginationProps) {
  const tGeneric = useTranslations("generic");

  return (
    <Box>
      <Group justify="space-between">
        <Group gap="xs">
          <Button
            variant="subtle"
            size="sm"
            onClick={onPrevPage}
            disabled={currentPage === 1}
            color="orange"
            styles={{
              root: {
                color: currentPage === 1 ? "#9ca3af" : "var(--brand-primary)",
                "&:hover": {
                  backgroundColor:
                    currentPage === 1 ? "transparent" : "#fed7aa",
                  color: currentPage === 1 ? "#9ca3af" : "#ea580c",
                },
                "&:disabled": {
                  color: "#9ca3af",
                  cursor: "not-allowed",
                },
              },
            }}
          >
            {tGeneric("prev")}
          </Button>

          <Text size="sm" c="gray.7" px="xs">
            {currentPage}/{totalPages}
          </Text>

          <Button
            variant="subtle"
            size="sm"
            onClick={onNextPage}
            disabled={currentPage === totalPages}
            color="orange"
            styles={{
              root: {
                color: currentPage === totalPages ? "#9ca3af" : "var(--brand-primary)",
                "&:hover": {
                  backgroundColor:
                    currentPage === totalPages ? "transparent" : "#fed7aa",
                  color: currentPage === totalPages ? "#9ca3af" : "#ea580c",
                },
                "&:disabled": {
                  color: "#9ca3af",
                  cursor: "not-allowed",
                },
              },
            }}
          >
            {tGeneric("next")}
          </Button>
        </Group>
      </Group>
    </Box>
  );
}
