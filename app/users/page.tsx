"use client";

import { useGetAllAccountsUsers } from "@/hooks/use-accounts";
import { User } from "@/lib/types/users";
import { Divider } from "@mantine/core";
import { useEffect, useState } from "react";
import { UserTable } from "../../components/molecules/UserTable";
import { UsersFilters } from "../../components/molecules/UsersFilters";
import { UsersPageHeader } from "../../components/molecules/UsersPageHeader";
import { UsersPagination } from "../../components/molecules/UsersPagination";
import { AddUserModal } from "../../components/organisms/AddUserModal";
import { BatchUpdateModal } from "../../components/organisms/BatchUpdateModal";
import { DashboardLayout } from "../../components/organisms/DashboardLayout";
import { EditUserModal } from "../../components/organisms/EditUserModal";
import { useIsLogin } from "@/hooks/use-is-login";

export default function UsersPage() {
  const [users, setUsers] = useState<Partial<User>[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [searchTrigger, setSearchTrigger] = useState(0);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [isEditUserModalOpen, setIsEditUserModalOpen] = useState(false);
  const [isBatchUpdateModalOpen, setIsBatchUpdateModalOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const [selectedUser, setSelectedUser] = useState<Partial<User> | null>(null);
  const [filters, setFilters] = useState({
    name: "",
    email: "",
    phone: "",
    account: "",
  });

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError(false);
        const data = await useGetAllAccountsUsers(filters, currentPage);

        setUsers(data?.users ? [...data.users] : []);
        setTotalPages(data?.total || 0);
      } catch (err) {
        console.error("Error fetching users:", err);
        setError(true);
        setUsers([]);
        setTotalPages(0);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [currentPage, searchTrigger]);

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const handleAddUser = (newUser: Partial<User>) => {
    setUsers((prev) => [newUser, ...prev]);
  };

  const handleEditUser = (user: Partial<User>) => {
    setSelectedUser(user);
    setIsEditUserModalOpen(true);
  };

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  const handleSaveEditUser = (userData: any) => {
    if (selectedUser) {
      const updatedUser: Partial<User> = {
        ...selectedUser,
        first_name: userData.first_name,
        last_name: userData.last_name,
        middle_name: userData.middle_name,
        email: userData.email,
        cell_phone: userData.cell_phone,
        roles: [
          {
            role_id: null,
            role_name: userData.isDefaultAdmin
              ? "Default Admin"
              : userData.role,
            b2baccounts: selectedUser.b2baccounts ?? [],
          },
        ],
        is_defualt_admin: userData.isDefaultAdmin,
      };
      setUsers((prev) =>
        prev.map((user) =>
          user.person_id === selectedUser.person_id ? updatedUser : user
        )
      );
      setSelectedUser(null);
    }
  };

  const handleSearch = () => {
    // Reset to page 1 and force a refetch through the effect. Toggling
    // searchTrigger guarantees the fetch fires even when already on page 1.
    setCurrentPage(1);
    setSearchTrigger((prev) => prev + 1);
  };

  const handleReset = () => {
    setFilters({ name: "", email: "", phone: "", account: "" });
  };

  if (!useIsLogin()) {
    return;
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 bg-white p-6 rounded-lg">
        <UsersPageHeader
          onToggleExpanded={toggleExpand}
          isExpanded={isExpanded}
          onAddUser={() => setIsAddUserModalOpen(true)}
          onBatchUpdate={() => setIsBatchUpdateModalOpen(true)}
        />

        <Divider className="my-4" />

        {isExpanded && (
          <UsersFilters
            filters={filters}
            onFiltersChange={setFilters}
            onSearch={handleSearch}
            onReset={handleReset}
          />
        )}

        {isExpanded && (
          <UserTable
            users={users}
            onEditUser={handleEditUser}
            loading={loading}
            error={error}
          />
        )}

        {isExpanded && !loading && !error && totalPages > 0 && (
          <UsersPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPrevPage={handlePrevPage}
            onNextPage={handleNextPage}
          />
        )}
      </div>

      <AddUserModal
        isOpen={isAddUserModalOpen}
        onClose={() => setIsAddUserModalOpen(false)}
        onSave={handleAddUser}
      />

      {selectedUser && (
        <EditUserModal
          isOpen={isEditUserModalOpen}
          onClose={() => {
            setIsEditUserModalOpen(false);
            setSelectedUser(null);
          }}
          onSave={handleSaveEditUser}
          userData={selectedUser}
        />
      )}

      <BatchUpdateModal
        isOpen={isBatchUpdateModalOpen}
        setSearchTrigger={() => setSearchTrigger((prev) => prev + 1)}
        onClose={() => setIsBatchUpdateModalOpen(false)}
      />
    </DashboardLayout>
  );
}
