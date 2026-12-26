"use client";

import { notFound } from "next/navigation";

import AppBreadcrumb from "@/app/_components/app-breadcrumb";
import GlobalLoader from "@/app/_components/global-loader";
import { useAuthContext } from "@/app/_hooks/use-auth-context";
import { useT } from "@/app/_hooks/use-t";
import { PermissionEnum } from "@/common/enums/permission";

import CronList from "@/app/(authenticated)/dashboard/app-settings/cron/_components/cron-list";
import { useGetCronList } from "@/app/(authenticated)/dashboard/app-settings/cron/_hooks/use-get-cron-list";
import { useRunCronByKey } from "@/app/(authenticated)/dashboard/app-settings/cron/_hooks/use-run-cron-by-key";
import { APP_SETTINGS_CRON_MESSAGES } from "@/app/(authenticated)/dashboard/app-settings/cron/_messages";

export default function CronPageClient() {
  const { t } = useT(APP_SETTINGS_CRON_MESSAGES);
  const { auth } = useAuthContext();
  const canView =
    auth?.permissions.includes(PermissionEnum.CRONS_VIEW) ?? false;
  const canRun = auth?.permissions.includes(PermissionEnum.CRONS_RUN) ?? false;

  const cronListQuery = useGetCronList(canView);
  const runCronMutation = useRunCronByKey();

  if (auth && !canView) notFound();

  if (!canView) return <GlobalLoader />;

  return (
    <div className="w-full flex justify-center min-w-0">
      <main className="w-full max-w-5xl flex flex-col px-4 pb-10 sm:px-6 lg:px-10">
        <AppBreadcrumb
          items={[
            { name: t("breadcrumb.appSettings") },
            { name: t("breadcrumb.cron") },
          ]}
        />

        <div className="mt-4 mb-6 flex flex-col gap-1">
          <h1 className="font-heading text-2xl">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("description")}</p>
        </div>

        <CronList
          data={cronListQuery.data?.data.data ?? []}
          isLoading={cronListQuery.isLoading}
          isError={cronListQuery.isError}
          canRun={canRun}
          runningKey={
            runCronMutation.isPending
              ? (runCronMutation.variables ?? null)
              : null
          }
          onRun={(key) => runCronMutation.mutate(key)}
          onRetry={() => cronListQuery.refetch()}
        />
      </main>
    </div>
  );
}
