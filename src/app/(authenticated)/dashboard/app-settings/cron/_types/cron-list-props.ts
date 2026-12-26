import type { TCronListResponse } from "@/api/main/modules/master/crons/types/cron-list-response";
import type { CronKeyEnum } from "@/api/main/modules/master/crons/enums/cron-key";

export type TCronListProps = {
  data: TCronListResponse[];
  isLoading: boolean;
  isError: boolean;
  canRun: boolean;
  runningKey: CronKeyEnum | null;
  onRun: (key: CronKeyEnum) => void;
  onRetry: () => void;
};
