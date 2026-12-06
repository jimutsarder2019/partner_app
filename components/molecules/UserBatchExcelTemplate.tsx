"use client";

import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

const userBatchExcelTemplate = async () => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Template");

  // Define Columns
  worksheet.columns = [
    { header: "Item Name", key: "name", width: 20 },
    { header: "Category", key: "category", width: 20 },
    { header: "Quantity", key: "qty", width: 10 },
  ];

  // Define Dropdown Options
  const categories = ["Electronics", "Furniture", "Groceries", "Clothing"];

  // Apply Dropdown to Column B (Rows 2 to 100)
  for (let i = 2; i <= 100; i++) {
    worksheet.getCell(`B${i}`).dataValidation = {
      type: "list",
      allowBlank: true,
      formulae: [`"${categories.join(",")}"`], // Options must be comma-separated strings
      showErrorMessage: true,
      errorTitle: "Invalid Selection",
      error: "Please select a category from the list.",
    };
  }

  // Export and Save
  const buffer = await workbook.xlsx.writeBuffer();
  const fileType =
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  saveAs(new Blob([buffer], { type: fileType }), "template.xlsx");
};

export default userBatchExcelTemplate;
