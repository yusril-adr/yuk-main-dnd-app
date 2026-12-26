"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { If, Then } from "react-if";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/app/_components/ui/alert-dialog";
import { Badge } from "@/app/_components/ui/badge";
import { Button } from "@/app/_components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/app/_components/ui/item";
import { Spinner } from "@/app/_components/ui/spinner";
import { useLocale } from "@/app/_hooks/use-locale";
import { useT } from "@/app/_hooks/use-t";

import { APP_SETTINGS_CRON_MESSAGES } from "@/app/(authenticated)/dashboard/app-settings/cron/_messages";
import type { TCronRowProps } from "@/app/(authenticated)/dashboard/app-settings/cron/_types/cron-row-props";
import { formatCronDate } from "@/app/(authenticated)/dashboard/app-settings/cron/_utils/format-cron-date";

export default function CronRow({
  cron,
  canRun,
  isRunning,
  isRunDisabled,
  onRun,
}: TCronRowProps) {
  const { t } = useT(APP_SETTINGS_CRON_MESSAGES);
  const { locale } = useLocale();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <Item role="listitem" className="items-start md:items-center">
      <ItemContent className="min-w-0">
        <ItemTitle className="flex-wrap">
          {cron.name}
          <Badge variant="secondary">
            {cron.cron_expression}
          </Badge>
        </ItemTitle>
        <ItemDescription>{cron.description}</ItemDescription>
        <p className="text-xs text-muted-foreground">
          {t("nextRun")}:{" "}
          {cron.next_run_at ? (
            <time dateTime={cron.next_run_at}>
              {formatCronDate(cron.next_run_at, cron.time_zone, locale)}
            </time>
          ) : (
            t("noNextRun")
          )}{" "}
          ({cron.time_zone})
        </p>
      </ItemContent>

      <If condition={canRun}>
        <Then>
          <ItemActions className="w-full md:w-auto">
            <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <AlertDialogTrigger
                render={<Button variant="outline" size="sm" />}
                disabled={isRunDisabled}
                className="w-full md:w-auto"
              >
                <If condition={isRunning}>
                  <Then>
                    <Spinner data-icon="inline-start" />
                  </Then>
                </If>
                <If condition={!isRunning}>
                  <Then>
                    <Play data-icon="inline-start" />
                  </Then>
                </If>
                {t("runNow")}
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    {t("runDialog.title", { name: cron.name })}
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    {t("runDialog.description")}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{t("runDialog.cancel")}</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      setIsDialogOpen(false);
                      onRun(cron.key);
                    }}
                  >
                    {t("runDialog.confirm")}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </ItemActions>
        </Then>
      </If>
    </Item>
  );
}
