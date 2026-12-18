import type { TLoginResponse } from "@/api/main/modules/auth/login/types/login-response";

// Same shape as the login response, with a rotated refresh token
export type TRefreshResponse = TLoginResponse;
