import type { Metadata } from "next";
import { AdminTransactionsClient } from "@/components/dashboard/AdminTransactionsClient";

export const metadata: Metadata = {
  title: "Transactions | Bechedaw.com",
  description: "Read-only audit ledger of Stripe transactions and revenue.",
};

export default function AdminTransactionsPage() {
  return <AdminTransactionsClient />;
}
