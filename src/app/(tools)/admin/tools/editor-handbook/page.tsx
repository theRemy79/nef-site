import { redirect } from "next/navigation";
import { requireAdminTool } from "@/lib/require-admin-tool";

export default async function Page() {
  await requireAdminTool("fieldGuide");
  redirect("/admin/tools/field-guide/#editor-handbook");
}
