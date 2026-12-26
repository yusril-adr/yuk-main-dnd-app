import type { TCronListResponse } from "@/api/main/modules/master/crons/types/cron-list-response";
import type { CronKeyEnum } from "@/api/main/modules/master/crons/enums/cron-key";

export type TCronRowProps = {
  cron: TCronListResponse;
  canRun: boolean;
  isRunning: boolean;
  isRunDisabled: boolean;
  onRun: (key: CronKeyEnum) => void;
};
