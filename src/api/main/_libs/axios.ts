import axios from "axios";
import CONFIG from "@/common/constants/config";
import AccessToken from "@/libs/cookies/access-token";
import RefreshToken from "@/libs/cookies/refresh-token";
import { toast } from "sonner";
import type { TMainApiResponse } from "../types/response";
import MainAPINotFoundError from "../errors/not-found-error";
import MainAPIValidationError from "../errors/validation-error";
import { logout } from "@/utils/logout";
import MAIN_API_PATH from "../_const/path";
import { refreshSession } from "./refresh-session";

declare module "axios" {
  interface AxiosRequestConfig {
    // Set when a request is retried after a refresh, so it is retried once
    _retry?: boolean;
  }
}

// These answer 401 for their own reasons; refreshing would loop or hide it
const NO_REFRESH_PATHS: string[] = [
  MAIN_API_PATH.AUTH.LOGIN,
  MAIN_API_PATH.AUTH.REFRESH,
  MAIN_API_PATH.AUTH.LOGOUT,
];

function getBearerToken(header: unknown): string | null {
  if (typeof header !== "string") return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1] : null;
}

export const mainAxios = axios.create({
  baseURL: CONFIG.MAIN_API_BASE_URL,
  // Removes the '[]' and repeats the key instead
  paramsSerializer: {
    indexes: null,
  },
});

mainAxios.interceptors.request.use((config) => {
  const token = AccessToken.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

mainAxios.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.isAxiosError) {
      const statusCode = error.response?.status;

      const defaultErrorResponse = error.response
        ?.data as TMainApiResponse<null>;

      const config = error.config;
      const canRefresh =
        statusCode === 401 &&
        config &&
        !config._retry &&
        !NO_REFRESH_PATHS.includes(config.url ?? "") &&
        !!RefreshToken.get();

      if (canRefresh && config) {
        config._retry = true;
        const failedAccessToken = getBearerToken(
          config.headers?.Authorization,
        );

        let newAccessToken: string | null;
        try {
          newAccessToken = await refreshSession(failedAccessToken);
        } catch (refreshError) {
          // Refresh failed for a non-auth reason (network, 5xx): keep the session
          return Promise.reject(refreshError);
        }

        if (newAccessToken) {
          config.headers.Authorization = `Bearer ${newAccessToken}`;
          return mainAxios(config);
        }
      }

      toast.dismiss();
      switch (statusCode) {
        case 400: {
          const validationErrorResponse = error.response
            ?.data as TMainApiResponse<null>;

          if (Array.isArray(validationErrorResponse.message)) {
            throw new MainAPIValidationError(validationErrorResponse.message);
          } else {
            toast.error(defaultErrorResponse.message as string);
          }
          break;
        }

        case 401: {
          toast.error(defaultErrorResponse.message as string);
          logout();
          break;
        }
        case 404: {
          throw new MainAPINotFoundError(
            defaultErrorResponse.message as string,
          );
        }
        default: {
          toast.error(defaultErrorResponse.message as string);
          break;
        }
      }
    }
    return Promise.reject(error);
  },
);
