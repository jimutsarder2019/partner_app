"use client";

import { useUserGuide } from "@/contexts/UserGuideContext";
import { useIsMobile } from "@/hooks/use-mobile";
import { ActionIcon, Box, Button, Flex, Group, Text } from "@mantine/core";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { BsFillInfoCircleFill } from "react-icons/bs";
import { RiFolderUploadFill, RiUserAddFill } from "react-icons/ri";

interface UsersPageHeaderProps {
	onToggleExpanded: () => void;
	isExpanded: boolean;
	onAddUser: () => void;
	onBatchUpdate: () => void;
}

export function UsersPageHeader({ onToggleExpanded, isExpanded, onAddUser, onBatchUpdate }: UsersPageHeaderProps) {
	const t = useTranslations("users");
	const isMobile = useIsMobile();
	const { setPage, setIsUserGuideModalOpen } = useUserGuide();

	return (
		<Box>
			<Flex justify="space-between" align="center" direction={{ base: "column", md: "row" }} gap="md">
				<Group>
					<Text size="xl" fw={600} c="dark">
						{t("users")}
					</Text>
					<button
						className="px-3 hover:cursor-pointer"
						onClick={() => {
							setPage("users");
							setIsUserGuideModalOpen(true);
						}}
					>
						<BsFillInfoCircleFill color="var(--brand-primary)" size={18} />
					</button>
				</Group>

				<Group gap="sm" justify={isMobile ? "space-between" : "flex-end"} style={{ width: isMobile ? "100%" : "auto" }}>
					<Button
						variant="subtle"
						leftSection={<RiFolderUploadFill size={isMobile ? 12 : 16} />}
						onClick={onBatchUpdate}
						color="orange"
						size="sm"
						styles={{
							root: {
								color: "var(--brand-primary)",
								"&:hover": {
									backgroundColor: "#fed7aa",
									color: "#ea580c",
								},
							},
						}}
					>
						{t("batch_update")}
					</Button>

					<Button
						variant="subtle"
						leftSection={<RiUserAddFill size={isMobile ? 12 : 16} />}
						onClick={onAddUser}
						color="orange"
						size="sm"
						styles={{
							root: {
								color: "var(--brand-primary)",
								"&:hover": {
									backgroundColor: "#fed7aa",
									color: "#ea580c",
								},
							},
						}}
					>
						{t("add_user")}
					</Button>

					<ActionIcon variant="subtle" color="gray" onClick={onToggleExpanded} size="md">
						{isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
					</ActionIcon>
				</Group>
			</Flex>
		</Box>
	);
}
