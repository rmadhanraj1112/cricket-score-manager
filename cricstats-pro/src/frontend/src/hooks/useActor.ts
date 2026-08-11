import { createActor } from "@/backend";
import type { backendInterface } from "@/backend";
import { useActor as useCaffeineActor } from "@caffeineai/core-infrastructure";
import env from "../../env.json";

export function useActor(): {
  actor: backendInterface | null;
  isFetching: boolean;
} {
  // If env.json provides a backend_host, pass it as the agent host to createActor
  const agentOptions = {} as any;
  if (
    env &&
    typeof env.backend_host === "string" &&
    env.backend_host !== "undefined"
  ) {
    agentOptions.host = env.backend_host;
  }
  // If env provided 'undefined' (default) try common local dev host
  if (!agentOptions.host) {
    agentOptions.host = "http://127.0.0.1:8081";
  }

  const wrappedCreateActor = (
    canisterId: string,
    upload: (file: any) => Promise<Uint8Array>,
    download: (file: Uint8Array) => Promise<any>,
    options: any = {},
  ) => {
    const merged = {
      ...options,
      agentOptions: { ...(options.agentOptions || {}), ...agentOptions },
    };
    return createActor(canisterId, upload, download, merged);
  };

  return useCaffeineActor<backendInterface>(wrappedCreateActor as any);
}
