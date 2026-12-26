"use client";

import { Fragment } from "react";
import { Case, Default, Switch } from "react-if";

import { Card } from "@/app/_components/ui/card";
import { ItemGroup, ItemSeparator } from "@/app/_components/ui/item";

import CronEmptyState from "@/app/(authenticated)/dashboard/app-settings/cron/_components/cron-empty-state";
import CronErrorState from "@/app/(authenticated)/dashboard/app-settings/cron/_components/cron-error-state";
import CronListSkeleton from "@/app/(authenticated)/dashboard/app-settings/cron/_components/cron-list-skeleton";
import CronRow from "@/app/(authenticated)/dashboard/app-settings/cron/_components/cron-row";
import type { TCronListProps } from "@/app/(authenticated)/dashboard/app-settings/cron/_types/cron-list-props";

export default function CronList({
  data,
  isLoading,
  isError,
  canRun,
  runningKey,
  onRun,
  onRetry,
}: TCronListProps) {
  return (
    <Switch>
      <Case condition={isLoading}>
        <CronListSkeleton />
      </Case>
      <Case condition={isError}>
        <CronErrorState onRetry={onRetry} />
      </Case>
      <Case condition={data.length === 0}>
        <CronEmptyState />
      </Case>
      <Default>
        <Card size="sm" className="py-0">
          <ItemGroup className="gap-0">
            {data.map((cron, index) => (
              <Fragment key={cron.key}>
                {index > 0 && <ItemSeparator className="my-0" />}
                <CronRow
                  cron={cron}
                  canRun={canRun}
                  isRunning={runningKey === cron.key}
                  isRunDisabled={runningKey !== null}
                  onRun={onRun}
                />
              </Fragment>
            ))}
          </ItemGroup>
        </Card>
      </Default>
    </Switch>
  );
}
