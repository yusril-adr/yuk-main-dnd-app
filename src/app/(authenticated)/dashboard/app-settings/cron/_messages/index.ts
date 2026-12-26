import type { TLocale } from "@/libs/i18n/types/locale";

import en from "./en.json";
import id from "./id.json";

export const APP_SETTINGS_CRON_MESSAGES = {
  namespace: "appSettingsCron",
  en,
  id,
} as const satisfies {
  namespace: "appSettingsCron";
} & Record<TLocale, typeof en>;
