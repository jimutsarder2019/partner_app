import { B2BAccount } from "@/lib/types/users";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { LuChevronDown, LuChevronUp } from "react-icons/lu";

const UserTableAccounts = ({ accounts }: { accounts: B2BAccount[] }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const displayedAccounts = isExpanded ? accounts : accounts.slice(0, 3);
  const t = useTranslations("users");
  const tGeneric = useTranslations("generic");

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="flex flex-row items-center space-x-4">
      <div className="space-y-1">
        {displayedAccounts.map((account) => (
          <div key={account.id} className="text-sm text-gray-900 py-1">
            {account.name}
          </div>
        ))}
      </div>
      {accounts.length > 3 && (
        <div
          className="flex items-center text-orange-500 cursor-pointer"
          onClick={toggleExpand}
        >
          {isExpanded ? tGeneric("less") : tGeneric("more")}
          <span className="ml-2">
            {isExpanded ? (
              <LuChevronUp size={12} />
            ) : (
              <LuChevronDown size={12} />
            )}
          </span>
        </div>
      )}
    </div>
  );
};

export default UserTableAccounts;
