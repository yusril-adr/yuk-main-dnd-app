"use client";

import { Timer } from "lucide-react";

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/app/_components/ui/empty";
import { useT } from "@/app/_hooks/use-t";

import { APP_SETTINGS_CRON_MESSAGES } from "@/app/(authenticated)/dashboard/app-settings/cron/_messages";

export default function CronEmptyState() {
  const { t } = useT(APP_SETTINGS_CRON_MESSAGES);

  return (
    <Empty className="border bg-card">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Timer />
        </EmptyMedia>
        <EmptyTitle className="font-heading text-xl">
          {t("empty.title")}
        </EmptyTitle>
        <EmptyDescription>{t("empty.description")}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
