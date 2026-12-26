import type { CronKeyEnum } from "@/api/main/modules/master/crons/enums/cron-key";

export type TCronListResponse = {
  key: CronKeyEnum;
  name: string;
  description: string;
  cron_expression: string;
  time_zone: string;
  next_run_at: string | null;
};
