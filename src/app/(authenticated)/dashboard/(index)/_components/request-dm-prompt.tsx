"use client";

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
import { Button } from "@/app/_components/ui/button";
import { Spinner } from "@/app/_components/ui/spinner";
import { useAuthContext } from "@/app/_hooks/use-auth-context";
import { useT } from "@/app/_hooks/use-t";
import { DASHBOARD_HOME_MESSAGES } from "@/app/(authenticated)/dashboard/(index)/_messages";
import { useRequestDm } from "@/app/(authenticated)/dashboard/(index)/_hooks/use-request-dm";

export default function RequestDmPrompt() {
  const { auth } = useAuthContext();
  const { t } = useT(DASHBOARD_HOME_MESSAGES);
  const requestDmMutation = useRequestDm();

  return (
    <If condition={auth?.action_list?.is_can_request_dm === true}>
      <Then>
        <AlertDialog>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("requestDm.prompt")}{" "}
            <AlertDialogTrigger
              render={
                <Button
                  variant="link"
                  size="sm"
                  className="h-auto px-0 py-0 text-sm"
                />
              }
              disabled={requestDmMutation.isPending}
            >
              {t("requestDm.action")}
            </AlertDialogTrigger>
          </p>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t("requestDm.dialogTitle")}</AlertDialogTitle>
              <AlertDialogDescription>
                {t("requestDm.dialogDescription")}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("requestDm.cancel")}</AlertDialogCancel>
              <AlertDialogAction
                disabled={requestDmMutation.isPending}
                onClick={() => requestDmMutation.mutate()}
              >
                <If condition={requestDmMutation.isPending}>
                  <Then>
                    <Spinner data-icon="inline-start" />
                  </Then>
                </If>
                {t("requestDm.confirm")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Then>
    </If>
  );
}
