"use client";

import type React from "react";

import { useState, useEffect } from "react";
import { X, Upload } from "lucide-react";
import { callApi } from "../../lib/callApi";
import { useTranslations } from "next-intl";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { useGetAccounts } from "@/hooks/use-accounts";
import { useCreateNotes } from "@/hooks/use-create-notes";

interface BatchUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  setSearchTrigger: (status: boolean) => void;
}

export function BatchUpdateModal({
  isOpen,
  onClose,
  setSearchTrigger,
}: BatchUpdateModalProps) {
  const t = useTranslations("users");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [finalImportData, setFinalImportData] = useState<any>([]);
  const [userAccount, setUserAccount] = useState<any>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const alphabet = Array.from({ length: 26 }, (_, i) =>
    String.fromCharCode(97 + i).toUpperCase(),
  );

  useEffect(() => {
    const getUserAccountsData = async () => {
      const data = await useGetAccounts(1);
      setUserAccount(data?.accounts);
    };
    getUserAccountsData();
  }, []);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files && event.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = async (e: any) => {
        const buffer = e.target.result as ArrayBuffer;
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(buffer);
        const worksheet = workbook.getWorksheet(1);
        if (!worksheet) return;

        const headers: { [col: number]: string } = {};
        worksheet.getRow(1).eachCell((cell: ExcelJS.Cell, col: number) => {
          headers[col] = String(cell.value ?? "");
        });

        const excelData: any[] = [];
        worksheet.eachRow((row: ExcelJS.Row, rowNumber: number) => {
          if (rowNumber === 1) return;
          const rowData: any = {};
          row.eachCell({ includeEmpty: true }, (cell: ExcelJS.Cell, col: number) => {
            rowData[headers[col]] = cell.value;
          });
          excelData.push(rowData);
        });

        const parsed: any[] = [];
        for (const row of excelData) {
          if (row.Status && row.Role) {
            const b2bIds: number[] = [];
            for (const key in row) {
              if (key.includes("Account:") && row[key] === "Yes") {
                b2bIds.push(parseInt(key.replace("Account:", "")));
              }
            }
            parsed.push({
              name: row.Name,
              email: row.Email,
              phone: row.Phone,
              role: row.Role,
              status: row.Status,
              b2bIds,
              hash: "0104dee2d39fa486625f06b56434afe417391d1ae92e37aa2ffc3d6688ae2861",
              salt: "eLldsjlo8X0foepq",
              pass: "123456",
            });
          }
        }
        setFinalImportData(parsed);
      };
      reader.readAsArrayBuffer(file);
    } else {
      setSelectedFile(null);
      setFinalImportData([]);
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      setLoading(true);

      importExcelData({
        sql: 134679413,
        version: "1.1",
        users: finalImportData,
      });
      console.log("Uploading file:", selectedFile.name);
    }
  };

  const handleDownload = () => {
    getUsersData({
      //sql: 134678023,
      //version: "1.0",
      sql: 134679826,
      version: "1.2",
      rows_to_fetch: 200,
      startIndex: 0,
    });
  };

  const importExcelData = async ({
    sql,
    version,
    users,
  }: {
    sql: number;
    version: string;
    users: any;
  }) => {
    try {
      const params = {
        sql,
        version,
        users,
      };
      const response = await callApi(params);
      if (response.message) {
        setSelectedFile(null);
        setFinalImportData([]);
        onClose();
        setLoading(false);
        setSearchTrigger?.(true);
        await useCreateNotes(`User batch file is updated`);
      }
    } catch (error) {
      //TODO::
      setSelectedFile(null);
      setFinalImportData([]);
      onClose();
      setLoading(false);
    }
  };

  const downloadAddNewUserTemplate = () => {
    userBatchExcelTemplate();
  };

  const userBatchExcelTemplate = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Template");

    // Define Columns
    let columns = [
      { header: "Name", key: "name", width: 20 },
      { header: "Email", key: "email", width: 30 },
      { header: "Phone", key: "phone", width: 20 },
      { header: "Role", key: "role", width: 20 },
      { header: "Status", key: "status", width: 20 },
    ];

    // Define Dropdown Options
    const dropdownRoles = [
      "Payer Agent",
      "Payer Agent View All",
      "Credit Agent",
      "Credit Agent View All",
      "Super Admin",
    ];
    const dropdownAccountExistNot = ["Yes", "No"];
    const dropdownStatus = ["Active", "Deactive"];

    if (userAccount.length < 1) {
      const data = await useGetAccounts(1);
      setUserAccount(data?.accounts);
    }
    userAccount.forEach((account: any) => {
      columns.push({
        header: `Account:${account?.b2bpartner_id}`,
        key: account?.b2bpartner_id,
        width: 20,
      });
    });

    worksheet.columns = columns;
    for (let i = 2; i <= 100; i++) {
      worksheet.getCell(`D${i}`).dataValidation = {
        type: "list",
        allowBlank: true,
        formulae: [`"${dropdownRoles.join(",")}"`],
        showErrorMessage: true,
        errorTitle: "Invalid Selection",
        error: "Please select role from the list.",
      };

      worksheet.getCell(`E${i}`).dataValidation = {
        type: "list",
        allowBlank: true,
        formulae: [`"${dropdownStatus.join(",")}"`],
        showErrorMessage: true,
        errorTitle: "Invalid Selection",
        error: "Please select status from the list.",
      };

      for (let j = 5; j < columns.length; j++) {
        worksheet.getCell(`${alphabet[j]}${i}`).dataValidation = {
          type: "list",
          allowBlank: true,
          formulae: [`"${dropdownAccountExistNot.join(",")}"`],
          showErrorMessage: true,
          errorTitle: "Invalid Selection",
          error: "Please select Yes/No from the list.",
        };
      }
    }

    // Export and Save
    const buffer = await workbook.xlsx.writeBuffer();
    const fileType =
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    saveAs(
      new Blob([buffer], { type: fileType }),
      `Add_new_user_batch_template_${Date.now()}.xlsx`,
    );
  };

  const getUsersData = async ({
    sql,
    version,
    rows_to_fetch,
    startIndex,
  }: {
    sql: number;
    version: string;
    rows_to_fetch: number;
    startIndex: number;
  }) => {
    try {
      setMsg("Downloading...");
      const params = {
        sql,
        version,
        rows_to_fetch,
        startIndex,
      };
      const data = await callApi(params);
      const _userData = data.results;
      if (_userData.length > 0) {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Template");
        // Define Columns
        let columns = [
          { header: "Name", key: "name", width: 20 },
          { header: "Email", key: "email", width: 30 },
          { header: "Phone", key: "phone", width: 20 },
          { header: "Role", key: "role", width: 20 },
          { header: "Status", key: "status", width: 20 },
        ];
        // Define Dropdown Options
        const dropdownRoles = [
          "Payer Agent",
          "Payer Agent View All",
          "Credit Agent",
          "Credit Agent View All",
          "Super Admin",
        ];
        const dropdownAccountExistNot = ["Yes", "No"];
        const dropdownStatus = ["Active", "Deactive"];

        if (userAccount.length < 1) {
          const data = await useGetAccounts(1);
          setUserAccount(data?.accounts);
        }
        userAccount.forEach((account: any) => {
          columns.push({
            header: `Account:${account?.b2bpartner_id}`,
            key: account?.b2bpartner_id,
            width: 20,
          });
        });

        worksheet.columns = columns;

        for (let i = 0; i < _userData.length; i++) {
          let _status = _userData[i].status === 1 ? "Active" : "Deactive";
          let j = i + 2;
          worksheet.getCell(`A${j}`).value = _userData[i].first_name;
          worksheet.getCell(`B${j}`).value = _userData[i].email;
          worksheet.getCell(`C${j}`).value = _userData[i].cell_phone;
          worksheet.getCell(`D${j}`).value = _userData[i].roles[0].role_name;
          worksheet.getCell(`E${j}`).value = _status;

          worksheet.getCell(`D${j}`).dataValidation = {
            type: "list",
            allowBlank: true,
            formulae: [`"${dropdownRoles.join(",")}"`],
            showErrorMessage: true,
            errorTitle: "Invalid Selection",
            error: "Please select role from the list.",
          };

          worksheet.getCell(`E${j}`).dataValidation = {
            type: "list",
            allowBlank: true,
            formulae: [`"${dropdownStatus.join(",")}"`],
            showErrorMessage: true,
            errorTitle: "Invalid Selection",
            error: "Please select status from the list.",
          };
          let x = 5;
          userAccount.forEach((account: any) => {
            const exists = _userData[i].b2baccounts.some((obj: any) =>
              Object.values(obj).includes(account?.b2bpartner_id),
            );
            worksheet.getCell(`${alphabet[x]}${j}`).value = exists
              ? "Yes"
              : "No";
            worksheet.getCell(`${alphabet[x]}${j}`).dataValidation = {
              type: "list",
              allowBlank: true,
              formulae: [`"${dropdownAccountExistNot.join(",")}"`],
              showErrorMessage: true,
              errorTitle: "Invalid Selection",
              error: "Please select Yes/No from the list.",
            };
            x++;
          });
          setMsg("");
        }
        // Export and Save
        const buffer = await workbook.xlsx.writeBuffer();
        const fileType =
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
        saveAs(
          new Blob([buffer], { type: fileType }),
          `Existing_user_batch_template_${Date.now()}.xlsx`,
        );
      }
    } catch (error) {
      //TODO::
      setMsg("");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-800/70 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-lg mx-4">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">{t("user_batch_update")}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="space-y-3">
            <button
              style={{ cursor: `pointer` }}
              onClick={downloadAddNewUserTemplate}
              className="text-black-600 hover:text-blue-800 underline text-sm"
            >
              {t("download_add_new_user_template")}
            </button>
            <br />
            <button
              onClick={handleDownload}
              style={{ cursor: `pointer` }}
              className="text-black-600 hover:text-blue-800 underline text-sm"
            >
              {t("download_existing_user_list")}
            </button>
            <p style={{ color: `var(--brand-primary)` }}>{msg}</p>
          </div>

          <div
            style={{ fontSize: `15px` }}
            className="flex border-2 rounded-lg p-2 text-center transition-colors border-gray-300 hover:border-gray-400"
          >
            <Upload className="mt-1 mr-2 h-4 w-4 text-orange-500" />
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileSelect}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="cursor-pointer text-orange-600 hover:text-orange-700 underline"
            >
              {selectedFile
                ? selectedFile.name
                : t("placeholder_batch_update_file")}
            </label>
          </div>
        </div>

        <div className="flex justify-end space-x-3 p-6 border-t">
          <button
            onClick={handleUpload}
            disabled={!selectedFile}
            className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {loading ? t("uploading") : t("upload")}
          </button>
        </div>
      </div>
    </div>
  );
}
