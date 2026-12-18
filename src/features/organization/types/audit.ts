/** Audit actions written on `entity=Company|Branch|Department`. */
export const ORG_AUDIT_ACTION_LABEL: Record<string, string> = {
  "company.create": "Tạo công ty",
  "company.update": "Sửa công ty",
  "company.delete": "Xoá công ty",
  "branch.create": "Tạo chi nhánh",
  "branch.update": "Sửa chi nhánh",
  "branch.delete": "Xoá chi nhánh",
  "department.create": "Tạo phòng ban",
  "department.update": "Sửa phòng ban",
  "department.delete": "Xoá phòng ban",
  "department.move": "Chuyển phòng ban",
};

/**
 * Fields of an org unit worth showing in an update row. Ids (`parentId`) and `sortOrder` are left
 * out: the row has no names for them, and raw ids mean nothing to a reader.
 */
export const ORG_FIELD_LABEL: Record<string, string> = {
  code: "Mã",
  name: "Tên",
  shortName: "Tên viết tắt",
  taxCode: "Mã số thuế",
  address: "Địa chỉ",
  phone: "Điện thoại",
  email: "Email",
  representative: "Người đại diện",
  status: "Trạng thái",
};
