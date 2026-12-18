import { type AxiosResponse } from "axios";
import MAIN_API_PATH from "@/api/main/_const/path";
import type { TMainApiResponse } from "@/api/main/types/response";
import { authSessionAxios } from "@/api/main/_libs/auth-session-axios";

// The API reads the refresh token from the Authorization header, not the body
export const logoutSession = async (refreshToken: string) => {
  const response: AxiosResponse<TMainApiResponse<null>> =
    await authSessionAxios.post(MAIN_API_PATH.AUTH.LOGOUT, undefined, {
      headers: { Authorization: `Bearer ${refreshToken}` },
    });

  return response;
};
