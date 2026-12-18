import CONFIG from "@/common/constants/config";
import { COOKIE_OPTIONS } from "@/libs/cookies/access-token";

const RefreshToken = {
  get(): string | null {
    if (typeof document === "undefined") return null;

    const match = document.cookie.match(
      new RegExp(`(?:^|;\\s*)${CONFIG.COOKIE.REFRESH_TOKEN_KEY}=([^;]*)`),
    );
    return match ? decodeURIComponent(match[1]) : null;
  },

  set(refreshToken: string): void {
    document.cookie = `${CONFIG.COOKIE.REFRESH_TOKEN_KEY}=${encodeURIComponent(refreshToken)}; ${COOKIE_OPTIONS}`;
  },

  remove(): void {
    document.cookie = `${CONFIG.COOKIE.REFRESH_TOKEN_KEY}=; path=/; max-age=0`;
  },
};

export default RefreshToken;
