import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider, createRouter, createHashHistory } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { routeTree } from "./routeTree.gen";
import { waitForAuth } from "@/lib/AuthContext";
import "./index.css";
const queryClient = new QueryClient();
const router = createRouter({ routeTree, history: createHashHistory(), context: { queryClient, waitForAuth }, defaultPreload: "intent" });
ReactDOM.createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={queryClient}><RouterProvider router={router} /></QueryClientProvider>
);
