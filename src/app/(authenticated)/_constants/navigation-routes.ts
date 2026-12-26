import type { TNavSidebar } from "@/app/(authenticated)/_types/nav-sidebar";
import {
  Gauge,
  Scale,
  ShieldKeyhole,
  ShieldUser,
  Swords,
  Tent,
  Timer,
  Users,
  UserShield,
} from "lucide-react";
import { PermissionEnum } from "@/common/enums/permission";
import { NavSidebarVariantEnum } from "@/app/(authenticated)/_enums/nav-sidebar-variant";

const NAV_ROUTES: TNavSidebar[] = [
  {
    title: "Dashboard",
    icon: Gauge,
    path: "/dashboard",
  },
  {
    title: "Board",
    variant: NavSidebarVariantEnum.LABEL,
    authorizedPermissions: [PermissionEnum.PLAYER_BOARD_VIEW],
    children: [
      {
        title: "Stories",
        icon: Swords,
        path: "/dashboard/stories",
      },
      {
        title: "Events",
        icon: Tent,
        path: "/dashboard/events",
      },
      {
        title: "Goods",
        icon: Scale,
        path: "/dashboard/goods",
      },
    ],
  },
  {
    title: "Master",
    variant: NavSidebarVariantEnum.LABEL,
    children: [
      {
        title: "IAM",
        icon: ShieldUser,
        children: [
          {
            title: "Users",
            icon: Users,
            path: "/dashboard/master/iam/users",
            authorizedPermissions: [PermissionEnum.USERS_VIEW],
          },
          {
            title: "Roles",
            icon: UserShield,
            path: "/dashboard/master/iam/roles",
            authorizedPermissions: [PermissionEnum.ROLES_VIEW],
          },
          {
            title: "Permissions",
            icon: ShieldKeyhole,
            path: "/dashboard/master/iam/permissions",
            authorizedPermissions: [PermissionEnum.PERMISSIONS_VIEW],
          },
        ],
      },
      {
        title: "Stories",
        icon: Swords,
        path: "/dashboard/master/stories",
        authorizedPermissions: [PermissionEnum.STORIES_VIEW],
      },
      {
        title: "Events",
        icon: Tent,
        path: "/dashboard/master/events",
        authorizedPermissions: [PermissionEnum.EVENTS_VIEW],
      },
      {
        title: "Goods",
        icon: Scale,
        path: "/dashboard/master/goods",
        authorizedPermissions: [PermissionEnum.GOODS_VIEW],
      },
    ],
  },
  {
    title: "App Settings",
    variant: NavSidebarVariantEnum.LABEL,
    children: [
      {
        title: "Cron",
        icon: Timer,
        path: "/dashboard/app-settings/cron",
        authorizedPermissions: [PermissionEnum.CRONS_VIEW],
      },
    ],
  },
];

export default NAV_ROUTES;
