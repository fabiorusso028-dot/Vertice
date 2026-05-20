import { Agent, fetch as undiciFetch } from "undici";

/**
 * Node.js-only fetch for Supabase server clients (Server Actions, RSC).
 * Do not import this file from middleware — Edge cannot load undici/node:net.
 *
 * Corporate proxies: prefer NODE_EXTRA_CA_CERTS with your company root CA.
 * Dev-only fallback: SUPABASE_INSECURE_SSL=true in .env.local
 */
const useInsecureSsl =
  process.env.NODE_ENV === "development" &&
  process.env.SUPABASE_INSECURE_SSL === "true";

const insecureDispatcher = useInsecureSsl
  ? new Agent({
      connect: {
        rejectUnauthorized: false,
      },
    })
  : undefined;

export const supabaseFetch: typeof fetch = (input, init) => {
  if (insecureDispatcher) {
    return undiciFetch(
      input as Parameters<typeof undiciFetch>[0],
      {
        ...init,
        dispatcher: insecureDispatcher,
      } as Parameters<typeof undiciFetch>[1],
    ) as unknown as Promise<Response>;
  }
  return fetch(input, init);
};
