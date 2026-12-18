import { isAxiosError } from "axios";

import { logoutSession } from "@/api/main/modules/auth/logout";
import { refreshToken } from "@/api/main/modules/auth/refresh";
import AccessToken from "@/libs/cookies/access-token";
import RefreshToken from "@/libs/cookies/refresh-token";

const REFRESH_LOCK_NAME = "yuk-main-dnd-auth-refresh";

let refreshPromise: Promise<string | null> | null = null;

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function isJwtExpired(token: string): boolean {
  const exp = decodeJwtPayload(token)?.exp;
  return typeof exp !== "number" || exp * 1000 <= Date.now();
}

// Refresh tokens rotate, and reusing a rotated one revokes every session.
// Web Locks serialize refreshes across tabs so only one tab rotates at a time
async function withCrossTabLock<T>(fn: () => Promise<T>): Promise<T> {
  if (typeof navigator !== "undefined" && navigator.locks) {
    return navigator.locks.request(REFRESH_LOCK_NAME, fn);
  }
  return fn();
}

async function doRefresh(failedAccessToken: string | null): Promise<string | null> {
  return withCrossTabLock(async () => {
    // Another request or tab may have refreshed while this one waited
    const currentAccessToken = AccessToken.get();
    if (
      currentAccessToken &&
      currentAccessToken !== failedAccessToken &&
      !isJwtExpired(currentAccessToken)
    ) {
      return currentAccessToken;
    }

    const storedRefreshToken = RefreshToken.get();
    if (!storedRefreshToken) return null;

    try {
      const response = await refreshToken(storedRefreshToken);
      const data = response.data.data;
      if (!data.access_token) return null;

      // Logged out while the refresh was in flight: drop the new pair
      if (RefreshToken.get() !== storedRefreshToken) {
        if (data.refresh_token) {
          logoutSession(data.refresh_token).catch(
            () => undefined,
          );
        }
        return null;
      }

      AccessToken.set(data.access_token);
      if (data.refresh_token) {
        RefreshToken.set(data.refresh_token);
      }
      return data.access_token;
    } catch (error) {
      // Network or server errors keep the session; only a rejected token ends it
      if (
        isAxiosError(error) &&
        error.response &&
        error.response.status !== 401 &&
        error.response.status !== 403
      ) {
        throw error;
      }
      if (!isAxiosError(error)) throw error;
      return null;
    }
  });
}

// Single-flight: concurrent 401s share one refresh request.
// Resolves to a usable access token, or null when the session can't be refreshed
export function refreshSession(
  failedAccessToken: string | null,
): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = doRefresh(failedAccessToken).finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}
