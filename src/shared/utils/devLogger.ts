export const devLog = {
  info: (message: string, data: unknown = null): void => {
    if (import.meta.env.DEV) {
      if (data) {
        console.log(`ℹ️ ${message}`, data);
      } else {
        console.log(`ℹ️ ${message}`);
      }
    }
  },

  success: (message: string, data: unknown = null): void => {
    if (import.meta.env.DEV) {
      if (data) {
        console.log(`✅ ${message}`, data);
      } else {
        console.log(`✅ ${message}`);
      }
    }
  },

  error: (message: string, error: unknown = null): void => {
    if (import.meta.env.DEV) {
      if (error) {
        console.error(`❌ ${message}`, error);
      } else {
        console.error(`❌ ${message}`);
      }
    }
  },

  loading: (message: string): void => {
    if (import.meta.env.DEV) {
      console.log(`🔄 ${message}`);
    }
  },

  auth: (message: string, data: unknown = null): void => {
    if (import.meta.env.DEV) {
      if (data) {
        console.log(`🔐 ${message}`, data);
      } else {
        console.log(`🔐 ${message}`);
      }
    }
  },
};

export const createThrottledLogger = <TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  delay = 1000,
) => {
  let lastCall = 0;
  return (...args: TArgs): void => {
    const now = Date.now();
    if (now - lastCall >= delay) {
      fn(...args);
      lastCall = now;
    }
  };
};
