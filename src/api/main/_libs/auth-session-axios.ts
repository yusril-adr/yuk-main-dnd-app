import axios from "axios";
import CONFIG from "@/common/constants/config";

// Plain client for refresh/logout: no interceptors, so a 401 here never
// triggers another refresh or the global error toasts
export const authSessionAxios = axios.create({
  baseURL: CONFIG.MAIN_API_BASE_URL,
});
