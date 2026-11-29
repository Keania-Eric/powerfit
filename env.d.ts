/// <reference types="vite/client" />

declare module "vue-router" {
  interface RouteMeta {
    step?: 1 | 2 | 3 | 4;
    header?: "brand" | "back" | "none";
    title?: string;
    back?: string;
    requiresSelection?: boolean;
    results?: boolean;
  }
}

export {};
