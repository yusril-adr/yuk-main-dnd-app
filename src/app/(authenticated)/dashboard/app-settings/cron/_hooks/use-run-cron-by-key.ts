import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import type { AxiosResponse } from "axios";
import { toast } from "sonner";

import { runCronByKey } from "@/api/main/modules/master/crons";
import type { CronKeyEnum } from "@/api/main/modules/master/crons/enums/cron-key";
import { useT } from "@/app/_hooks/use-t";

import { APP_SETTINGS_CRON_MESSAGES } from "@/app/(authenticated)/dashboard/app-settings/cron/_messages";

// POST /master/crons/:key (crons:run). The job is queued, not finished, when
// the request succeeds
export function useRunCronByKey(
  options?: Omit<
    UseMutationOptions<AxiosResponse, Error, CronKeyEnum>,
    "mutationFn"
  >,
) {
  const { t } = useT(APP_SETTINGS_CRON_MESSAGES);

  return useMutation({
    ...options,
    mutationFn: (key: CronKeyEnum) => runCronByKey(key),
    onMutate: (...args) => {
      toast.loading(t("toast.running"));
      options?.onMutate?.(...args);
    },
    onSuccess: (...args) => {
      toast.dismiss();
      toast.success(t("toast.queued"));
      options?.onSuccess?.(...args);
    },
  });
}
