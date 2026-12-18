/**
 * Permission keys `Module.Action`, mirrored from the back end (`be-vpdt/src/auth/permissions.ts`).
 * Showing or hiding UI by these keys is a convenience: the API enforces every one of them.
 */
export const PERMISSIONS = {
  Organization: {
    View: "Organization.View",
    Create: "Organization.Create",
    Update: "Organization.Update",
    Delete: "Organization.Delete",
  },
  Employee: {
    View: "Employee.View",
    Create: "Employee.Create",
    Update: "Employee.Update",
    UpdateStatus: "Employee.UpdateStatus",
    Delete: "Employee.Delete",
    Export: "Employee.Export",
    Import: "Employee.Import",
  },
  EmployeeProfile: {
    View: "EmployeeProfile.View",
    Update: "EmployeeProfile.Update",
  },
  User: {
    View: "User.View",
    Create: "User.Create",
    Update: "User.Update",
    Lock: "User.Lock",
    ResetPassword: "User.ResetPassword",
    AssignRole: "User.AssignRole",
  },
  Role: {
    View: "Role.View",
    Create: "Role.Create",
    Update: "Role.Update",
    Delete: "Role.Delete",
  },
  UserSession: {
    View: "UserSession.View",
    Revoke: "UserSession.Revoke",
  },
  Audit: {
    View: "Audit.View",
    Export: "Audit.Export",
  },
} as const;

type Groups = typeof PERMISSIONS;
export type PermissionKey = {
  [M in keyof Groups]: Groups[M][keyof Groups[M]];
}[keyof Groups];
