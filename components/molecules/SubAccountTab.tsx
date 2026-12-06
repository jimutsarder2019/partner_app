"use client";

import { useState, useEffect } from "react";
import { callApi } from "../../lib/callApi";
import { FolderPlus, FolderMinus } from "lucide-react";
import Loading from "@/shared/components/loading";
import { useTranslations } from "next-intl";

interface SubAccountTabProps {
  account: any;
}

interface SubAccount {
  id: number;
  serial_number: number;
  grand_child_count: number;
  child_name: string;
  child_inserted_at: string;
  admin_name: string;
}

export function SubAccountTab({ account }: SubAccountTabProps) {
  const t = useTranslations("sub_account");
  const tg = useTranslations("generic");
  const parent_account_id: any = account?.id; //2
  const parent_account_name = account?.name;
  const partner_type = account?.account_type;
  const [subAccounts, setSubAccounts] = useState<SubAccount[]>([]);
  const [isGrandChildShow, setGrandChildShow] = useState<number>(0);
  const [pageReady, setPageReady] = useState<boolean>(false);

  useEffect(() => {
    if (parent_account_id) {
      getSubAccountList({
        sql: 134679404,
        version: "1.1",
        rows_to_fetch: 121,
        nextoffset: 0,
        page_num: 0,
        partner_type: partner_type,
        parent_account_id: parent_account_id,
      });
    }
  }, [parent_account_id, partner_type]);

  const getSubAccountList = async (
    {
      sql,
      version,
      rows_to_fetch,
      nextoffset,
      page_num,
      partner_type,
      parent_account_id,
    }: {
      sql: number;
      version: string;
      rows_to_fetch: number;
      nextoffset: number;
      page_num: number;
      partner_type: string;
      parent_account_id: number;
    },
    parent: any = "",
    s: number = 0,
    id: number = 0,
  ) => {
    try {
      const params = {
        sql,
        version,
        rows_to_fetch,
        nextoffset,
        page_num,
        partner_type,
        parent_account_id,
      };
      const data = await callApi(params);
      setPageReady(true);
      if (data.results && data.results.length) {
        if (params.rows_to_fetch) {
          setSubAccounts(data.results);
        } else {
          renderChildAccount(data.results, parent, s, id);
        }
      }
    } catch (error) {
      //TODO::
    }
  };

  const showGrandChild = (event: any, s: number, id: number) => {
    setGrandChildShow(s);
    let parentTr = event.target.parentNode.parentNode;
    if (event.target.tagName === "path") {
      parentTr = event.target.parentNode.parentNode.parentNode;
    }

    const grandChilds = document.querySelectorAll(`.grand-child`);
    if (grandChilds.length > 0) {
      for (const grandChild of grandChilds) {
        grandChild.remove();
      }
    }

    getSubAccountList(
      {
        sql: 134679404,
        version: "1.0",
        rows_to_fetch: 0,
        nextoffset: 0,
        page_num: 0,
        partner_type: partner_type,
        parent_account_id: id,
      },
      parentTr,
      s,
      id,
    );
  };

  const renderChildAccount = (
    data: any,
    parentTr: any,
    s: number,
    id: number,
  ) => {
    const _tdClass =
      "px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white";
    const trowClass = `hover:bg-gray-50 dark:hover:bg-gray-700 grand-child-${id} grand-child`;

    let _subSerial = data.length;
    data.map((gChild: any, index: number) => {
      const _td = document.createElement("td");
      const serial = document.createElement("td");
      const partner_id = document.createElement("td");
      const partner_name = document.createElement("td");
      const account_id = document.createElement("td");
      const account_name = document.createElement("td");
      const account_admin = document.createElement("td");
      const created_on = document.createElement("td");

      const trow = document.createElement("tr");

      trow.setAttribute("class", trowClass);
      serial.setAttribute("class", _tdClass);
      partner_id.setAttribute("class", _tdClass);
      partner_id.setAttribute("style", "padding-left:60px");
      partner_name.setAttribute("class", _tdClass);
      account_id.setAttribute("class", _tdClass);
      account_name.setAttribute("class", _tdClass);
      account_admin.setAttribute("class", _tdClass);
      created_on.setAttribute("class", _tdClass);

      serial.innerText = `${s}.${_subSerial}`;
      partner_id.innerText = gChild.id;
      partner_name.innerText = gChild.child_name;
      account_id.innerText = parent_account_id;
      account_name.innerText = parent_account_name;
      account_admin.innerText = gChild.admin_name;
      created_on.innerText = gChild.child_inserted_at;
      trow.setAttribute("class", trowClass);

      trow.append(serial);
      trow.append(partner_id);
      trow.append(partner_name);
      trow.append(account_id);
      trow.append(account_name);
      trow.append(account_admin);
      trow.append(created_on);
      parentTr.after(trow);
      _subSerial -= 1;
    });
  };

  const checkGrandChildShow = (_serial: number | string | boolean) => {
    return isGrandChildShow === _serial ? true : false;
  };

  const removeGrandChild = () => {
    setGrandChildShow(0);
    const grandChilds = document.querySelectorAll(`.grand-child`);
    if (grandChilds.length > 0) {
      for (const grandChild of grandChilds) {
        grandChild.remove();
      }
    }
  };

  const renderIcon = (s: number, id: number) => {
    if (!checkGrandChildShow(s)) {
      return (
        <FolderPlus
          onClick={(e) => showGrandChild(e, s, id)}
          className="text-orange-500 mr-2"
          size={16}
        />
      );
    } else {
      return (
        <FolderMinus
          onClick={() => removeGrandChild()}
          className="text-orange-500 mr-2"
          size={16}
        />
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th></th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  {t("partner_id")}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  {t("partner_name")}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  {t("account_id")}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  {t("account_name")}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  {t("account_admin")}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  {t("created_on")}
                </th>
              </tr>
            </thead>
            <tbody
              style={{ height: `4rem` }}
              className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700"
            >
              {subAccounts.length === 0 && (
                <tr className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td
                    colSpan={5}
                    className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white"
                  >
                    {tg("no_result_found")}
                  </td>
                </tr>
              )}
              {subAccounts.map(
                (subAccount, index) =>
                  subAccount.child_name && (
                    <tr
                      key={subAccount.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        {subAccount.serial_number}
                      </td>
                      <td
                        style={{
                          paddingLeft:
                            subAccount.grand_child_count === 0
                              ? `47px`
                              : `none`,
                        }}
                        className="flex px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white"
                      >
                        {subAccount.grand_child_count > 0 &&
                          renderIcon(subAccount.serial_number, subAccount.id)}
                        {subAccount.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        {subAccount.child_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        {parent_account_id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        {parent_account_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        {subAccount.admin_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        {subAccount.child_inserted_at}
                      </td>
                    </tr>
                  ),
              )}
            </tbody>
          </table>
          {!pageReady && (
            <div style={{ marginBottom: `2rem` }}>
              <Loading />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
