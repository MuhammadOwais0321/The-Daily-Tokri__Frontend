import type { Metadata } from "next";
import { AdminAuditLogsView } from "./(components)/AdminAuditLogsView";

export const metadata: Metadata = {
  title: "Audit Logs — The-Daily-Tokri Admin",
  description: "View and inspect system audit trail and user activities",
};

export default function AdminAuditLogsPage() {
  return <AdminAuditLogsView />;
}
