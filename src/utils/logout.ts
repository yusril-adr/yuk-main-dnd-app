import CONFIG from "@/common/constants/config";
import { logoutSession } from "@/api/main/modules/auth/logout";
import AccessToken from "@/libs/cookies/access-token";
import RefreshToken from "@/libs/cookies/refresh-token";
import { globalQueryClient } from "@/libs/react-query/global-query-client";

export function logout() {
  const refreshToken = RefreshToken.get();

  AccessToken.remove();
  RefreshToken.remove();
  globalQueryClient.setQueryData(CONFIG.QUERY_KEY.MAIN_API.AUTH.ME(), null);
  globalQueryClient.removeQueries({
    queryKey: CONFIG.QUERY_KEY.MAIN_API.AUTH.ALL(),
  });

  // Revoke this session's refresh token; local state is already cleared
  if (refreshToken) {
    logoutSession(refreshToken).catch(() => undefined);
  }
}
