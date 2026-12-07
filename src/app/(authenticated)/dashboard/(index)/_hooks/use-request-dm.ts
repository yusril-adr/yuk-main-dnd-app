import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import type { AxiosResponse } from "axios";
import { toast } from "sonner";

import { requestDm } from "@/api/main/modules/auth/request-dm";
import type { TUserMeResponse } from "@/api/main/modules/auth/me/types/user-me-response";
import type { TMainApiResponse } from "@/api/main/types/response";
import MainAPINotFoundError from "@/api/main/errors/not-found-error";
import CONFIG from "@/common/constants/config";
import { useT } from "@/app/_hooks/use-t";
import { DASHBOARD_HOME_MESSAGES } from "@/app/(authenticated)/dashboard/(index)/_messages";

export function useRequestDm(
  options?: Omit<
    UseMutationOptions<
      AxiosResponse<TMainApiResponse<TUserMeResponse>>,
      Error,
      void
    >,
    "mutationFn"
  >,
) {
  const { t } = useT(DASHBOARD_HOME_MESSAGES);
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: requestDm,
    onSuccess: async (data, ...args) => {
      queryClient.setQueryData(CONFIG.QUERY_KEY.MAIN_API.AUTH.ME(), data);
      await queryClient.invalidateQueries({
        queryKey: CONFIG.QUERY_KEY.MAIN_API.AUTH.ME(),
        exact: true,
      });

      toast.dismiss();
      toast.success(t("requestDm.toastSuccess"), {
        description: t("requestDm.toastHint"),
        action: {
          label: t("requestDm.switchRole"),
          onClick: () => router.push("/switch-role"),
        },
      });
      await options?.onSuccess?.(data, ...args);
    },
    onError: (error, ...args) => {
      // 403 and 409 are already toasted by the axios interceptor.
      if (error instanceof MainAPINotFoundError) {
        toast.error(error.message);
      }
      queryClient.invalidateQueries({
        queryKey: CONFIG.QUERY_KEY.MAIN_API.AUTH.ME(),
        exact: true,
      });
      options?.onError?.(error, ...args);
    },
  });
}
