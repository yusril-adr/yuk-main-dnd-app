"use client";

import { Fragment } from "react";

import { Card } from "@/app/_components/ui/card";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemSeparator,
} from "@/app/_components/ui/item";
import { Skeleton } from "@/app/_components/ui/skeleton";
import { useT } from "@/app/_hooks/use-t";

import { APP_SETTINGS_CRON_MESSAGES } from "@/app/(authenticated)/dashboard/app-settings/cron/_messages";

const SKELETON_ROW_COUNT = 3;

export default function CronListSkeleton() {
  const { t } = useT(APP_SETTINGS_CRON_MESSAGES);

  return (
    <Card
      size="sm"
      className="py-0"
      aria-busy="true"
      aria-label={t("skeleton.loadingAria")}
    >
      <ItemGroup className="gap-0">
        {Array.from({ length: SKELETON_ROW_COUNT }).map((_, index) => (
          <Fragment key={index}>
            {index > 0 && <ItemSeparator className="my-0" />}
            <Item role="listitem">
              <ItemContent>
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-64 max-w-full" />
                <Skeleton className="h-3 w-48 max-w-full" />
              </ItemContent>
              <ItemActions>
                <Skeleton className="h-7 w-24" />
              </ItemActions>
            </Item>
          </Fragment>
        ))}
      </ItemGroup>
    </Card>
  );
}
