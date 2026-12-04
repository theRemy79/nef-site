import type { Access, FieldAccess, PayloadRequest } from "payload";
export const isAdmin = (req: Pick<PayloadRequest, "user">) =>
  (req.user as { role?: string } | null)?.role === "admin";
export const isStaff = (req: Pick<PayloadRequest, "user">) =>
  ["admin", "editor"].includes((req.user as { role?: string } | null)?.role || "");
export const admin: Access = ({ req }) => isAdmin(req);
export const staff: Access = ({ req }) => isStaff(req);
export const staffField: FieldAccess = ({ req }) => isStaff(req);
export const adminField: FieldAccess = ({ req }) => isAdmin(req);
export const own: Access = ({ req }) =>
  isAdmin(req) || (req.user ? { user: { equals: req.user.id } } : false);
export const ownOrStaff: Access = ({ req }) =>
  isStaff(req) || (req.user ? { user: { equals: req.user.id } } : false);
export const idOf = (value: any): number | undefined =>
  typeof value === "object" ? value?.id : value;
