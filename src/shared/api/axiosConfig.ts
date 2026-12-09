import axios, { type AxiosError } from "axios";
import { getAccessToken } from "./tokenManager";
import { resolveApiBase } from "./baseUrl";

const baseURL = resolveApiBase();

if (import.meta.env.DEV) {
  console.log("🌐 URL base de API configurada:", baseURL);
}

const apiClient = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000,
  withCredentials: true,
});

apiClient.interceptors.request.use(
  (config) => {
    try {
      const token = getAccessToken?.();
      if (token && !config.headers?.Authorization) {
        config.headers.set("Authorization", `Bearer ${token}`);
      }
    } catch {
      // noop
    }

    if (import.meta.env.DEV) {
      const sanitizedHeaders: Record<string, unknown> = {
        ...(config.headers || {}),
      };
      if (sanitizedHeaders.Authorization) {
        sanitizedHeaders.Authorization = "Bearer ***";
      }

      console.log("🔄 API Request:", {
        method: config.method?.toUpperCase(),
        url: config.url,
        baseURL: config.baseURL,
        fullURL: `${config.baseURL}${config.url}`,
        data: config.data as unknown,
        headers: sanitizedHeaders,
        withCredentials: config.withCredentials,
      });
    }
    return config;
  },
  (error: unknown) => {
    if (import.meta.env.DEV) {
      console.error("❌ Request Error:", error);
    }
    // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- se repropaga lo que dio axios: envolverlo cambiaria lo que leen los `catch` de toda la app
    return Promise.reject(error);
  },
);

apiClient.interceptors.response.use(
  (response) => {
    if (import.meta.env.DEV) {
      let dataLog: unknown = response.data;
      try {
        if (
          dataLog &&
          typeof dataLog === "object" &&
          Object.prototype.hasOwnProperty.call(dataLog, "access_token")
        ) {
          dataLog = {
            ...(dataLog as Record<string, unknown>),
            access_token: "***",
          };
        }
      } catch {
        // noop
      }

      console.log("✅ API Response:", {
        status: response.status,
        statusText: response.statusText,
        url: response.config.url,
        data: dataLog,
      });
    }
    return response;
  },
  (error: AxiosError) => {
    if (import.meta.env.DEV) {
      const isAuthError = error.response?.status === 401;
      const logLevel = isAuthError ? "log" : "error";
      const emoji = isAuthError ? "🔒" : "❌";

      const sanitizedHeaders: Record<string, unknown> = {
        ...(error.config?.headers || {}),
      };
      if (sanitizedHeaders.Authorization) {
        sanitizedHeaders.Authorization = "Bearer ***";
      }

      console[logLevel](
        `${emoji} API Response ${isAuthError ? "(Auth required)" : "Error"}:`,
        {
          message: error.message,
          status: error.response?.status,
          statusText: error.response?.statusText,
          url: error.config?.url,
          data: error.response?.data,
          headers: sanitizedHeaders,
        },
      );
    }
    return Promise.reject(error);
  },
);

export default apiClient;
