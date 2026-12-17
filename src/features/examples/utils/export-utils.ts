import { type ExampleItem } from "../types";

/**
 * Utility xuất dữ liệu sang CSV (hỗ trợ tiếng Việt UTF-8 BOM)
 */
export function exportToCSV(items: ExampleItem[], filename = "example-data.csv") {
  const headers = [
    "ID",
    "Title",
    "Body",
    "Author",
    "Email",
    "Category",
    "Status",
    "Amount",
    "Views",
    "CreatedAt",
  ];

  const rows = items.map((item) => [
    item.id,
    `"${item.title.replace(/"/g, '""')}"`,
    `"${item.body.replace(/"/g, '""')}"`,
    `"${item.author.name}"`,
    `"${item.author.email}"`,
    `"${item.category}"`,
    `"${item.status}"`,
    item.amount,
    item.views,
    `"${item.createdAt}"`,
  ]);

  const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Utility xuất dữ liệu dạng bảng tính Excel XML tương thích 100% với Microsoft Excel
 */
export function exportToExcel(items: ExampleItem[], filename = "example-data.xls") {
  const tableRows = items
    .map(
      (item) => `
    <tr>
      <td>${item.id}</td>
      <td>${escapeHtml(item.title)}</td>
      <td>${escapeHtml(item.author.name)}</td>
      <td>${escapeHtml(item.author.email)}</td>
      <td>${item.category}</td>
      <td>${item.status}</td>
      <td>$${item.amount.toFixed(2)}</td>
      <td>${item.views}</td>
      <td>${item.createdAt}</td>
    </tr>`,
    )
    .join("");

  const excelTemplate = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta http-equiv="content-type" content="application/vnd.ms-excel; charset=UTF-8">
        <!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Posts Data</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
        <style>
          th { background-color: #f3f4f6; font-weight: bold; border: 0.5pt solid #d1d5db; padding: 6px; }
          td { border: 0.5pt solid #e5e7eb; padding: 6px; }
        </style>
      </head>
      <body>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Tiêu đề</th>
              <th>Tác giả</th>
              <th>Email</th>
              <th>Danh mục</th>
              <th>Trạng thái</th>
              <th>Doanh thu</th>
              <th>Lượt xem</th>
              <th>Ngày tạo</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
      </body>
    </html>
  `;

  const blob = new Blob([excelTemplate], { type: "application/vnd.ms-excel" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Utility mở cửa sổ In / Lưu PDF chuyên nghiệp chuẩn A4
 */
export function printAsPDF(items: ExampleItem[]) {
  const printWindow = window.open("", "_blank");
  if (!printWindow) return;

  const rowsHtml = items
    .map(
      (item) => `
    <tr>
      <td style="font-family: monospace; font-weight: bold;">#${item.id}</td>
      <td>
        <strong>${escapeHtml(item.title)}</strong><br/>
        <span style="color: #6b7280; font-size: 11px;">${escapeHtml(item.body.slice(0, 90))}...</span>
      </td>
      <td>${escapeHtml(item.author.name)}<br/><span style="color: #6b7280; font-size: 11px;">${item.author.email}</span></td>
      <td><span style="background: #f3f4f6; padding: 2px 6px; border-radius: 4px; font-size: 11px;">${item.category}</span></td>
      <td><span style="font-weight: 600; text-transform: capitalize;">${item.status}</span></td>
      <td style="font-family: monospace; text-align: right; font-weight: 600;">$${item.amount.toFixed(2)}</td>
      <td style="font-family: monospace; text-align: right;">${item.views.toLocaleString()}</td>
      <td style="font-size: 11px; color: #6b7280;">${item.createdAt}</td>
    </tr>`,
    )
    .join("");

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Báo Cáo Danh Sách Bản Ghi (Export PDF)</title>
        <style>
          @page { size: A4 landscape; margin: 15mm; }
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 12px; color: #111827; }
          .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #e5e7eb; padding-bottom: 12px; margin-bottom: 16px; }
          .title { font-size: 18px; font-weight: bold; }
          .meta { color: #6b7280; font-size: 11px; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th { background: #f9fafb; text-align: left; padding: 8px; border-bottom: 2px solid #e5e7eb; font-size: 11px; text-transform: uppercase; color: #4b5563; }
          td { padding: 8px; border-bottom: 1px solid #e5e7eb; vertical-align: top; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="title">Báo Cáo Danh Sách Bản Ghi — FLUX Enterprise</div>
            <div class="meta">Tổng số: ${items.length} bản ghi | Xuất ngày: ${new Date().toLocaleDateString("vi-VN")}</div>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th style="width: 50px;">ID</th>
              <th>Tiêu đề & Nội dung</th>
              <th>Tác giả</th>
              <th>Danh mục</th>
              <th>Trạng thái</th>
              <th style="text-align: right;">Doanh thu</th>
              <th style="text-align: right;">Lượt xem</th>
              <th>Ngày tạo</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
