import type { TRoleEntity } from "@/api/main/types/entities/iam/role-entity";

export type TLoginResponse = {
  access_token: string;
  selected_role: TRoleEntity | null;
  access_token_expired_at?: string;
  // Missing when the API has no refresh token support yet
  refresh_token?: string;
  refresh_token_expired_at?: string;
};
