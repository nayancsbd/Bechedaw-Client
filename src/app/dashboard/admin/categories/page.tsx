import type { Metadata } from "next";
import { AdminCategoriesClient } from "@/components/dashboard/AdminCategoriesClient";

export const metadata: Metadata = {
  title: "Manage Categories",
  description: "Create, edit, toggle, or delete marketplace categories.",
};

export default function AdminCategoriesPage() {
  return <AdminCategoriesClient />;
}
