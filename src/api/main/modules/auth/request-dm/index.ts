import { type AxiosResponse } from "axios";

import MAIN_API_PATH from "@/api/main/_const/path";
import { mainAxios } from "@/api/main/_libs/axios";
import type { TUserMeResponse } from "@/api/main/modules/auth/me/types/user-me-response";
import type { TMainApiResponse } from "@/api/main/types/response";

export const requestDm = async () => {
  const response: AxiosResponse<TMainApiResponse<TUserMeResponse>> =
    await mainAxios.post(MAIN_API_PATH.AUTH.REQUEST_DM);

  return response;
};
