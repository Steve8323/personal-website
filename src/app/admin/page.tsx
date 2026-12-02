import { redirect } from "next/navigation";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminIndex() {
  await requireAdminPage("/admin/posts");
  redirect("/admin/posts");
}
