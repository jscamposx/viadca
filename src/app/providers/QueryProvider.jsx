import { QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { crearQueryClient } from "./queryClient";

const QueryProvider = ({ children }) => {
  // En estado para que StrictMode no cree dos clientes en desarrollo.
  const [client] = useState(crearQueryClient);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};

export default QueryProvider;
