import type { AxiosResponse } from "axios";

import MAIN_API_PATH from "@/api/main/_const/path";
import { mainAxios } from "@/api/main/_libs/axios";
import type { TMainApiResponse } from "@/api/main/types/response";
import type { CronKeyEnum } from "./enums/cron-key";
import type { TCronListResponse } from "./types/cron-list-response";

// GET /master/crons (crons:view). data is a plain array
export const getCronList = async (): Promise<
  AxiosResponse<TMainApiResponse<TCronListResponse[]>>
> => {
  const response = await mainAxios.get(MAIN_API_PATH.MASTER.CRON.DEFAULT);

  return response;
};

// POST /master/crons/:key (crons:run). Queues the job; it runs asynchronously
export const runCronByKey = async (
  key: CronKeyEnum,
): Promise<AxiosResponse<TMainApiResponse<undefined>>> => {
  const response = await mainAxios.post(MAIN_API_PATH.MASTER.CRON.RUN(key));

  return response;
};
