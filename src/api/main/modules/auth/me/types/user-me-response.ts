import { TRoleEntity } from "@/api/main/types/entities/iam/role-entity";
import type { TUserEntity } from "@/api/main/types/entities/iam/user-entity";
import type { TUserMeActionList } from "@/api/main/modules/auth/me/types/user-me-action-list";

export type TUserMeResponse = TUserEntity & {
  selected_role: TRoleEntity | null;
  permissions: string[];
  action_list: TUserMeActionList;
};
