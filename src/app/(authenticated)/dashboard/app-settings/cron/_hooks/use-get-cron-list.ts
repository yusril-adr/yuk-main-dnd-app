import { useQuery } from "@tanstack/react-query";

import { getCronList } from "@/api/main/modules/master/crons";
import CONFIG from "@/common/constants/config";

export function useGetCronList(enabled: boolean) {
  return useQuery({
    queryKey: [CONFIG.QUERY_KEY.MAIN_API.MASTER.CRON.ALL()],
    queryFn: () => getCronList(),
    enabled,
  });
}
