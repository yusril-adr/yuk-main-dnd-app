import { type AxiosResponse } from "axios";
import MAIN_API_PATH from "@/api/main/_const/path";
import type { TMainApiResponse } from "@/api/main/types/response";
import { authSessionAxios } from "@/api/main/_libs/auth-session-axios";

import type { TRefreshResponse } from "@/api/main/modules/auth/refresh/types/refresh-response";

// The API reads the refresh token from the Authorization header, not the body
export const refreshToken = async (refreshToken: string) => {
  const response: AxiosResponse<TMainApiResponse<TRefreshResponse>> =
    await authSessionAxios.post(MAIN_API_PATH.AUTH.REFRESH, undefined, {
      headers: { Authorization: `Bearer ${refreshToken}` },
    });

  return response;
};
