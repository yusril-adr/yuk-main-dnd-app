import type { Metadata } from "next";
import CronPageClient from "./page-client";

export const metadata: Metadata = {
  title: "Cron",
};

export default function CronPage() {
  return <CronPageClient />;
}
