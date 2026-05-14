import PocketBase from "pocketbase";
import { POCKETBASE_URL, POCKETBASE_PUBLIC_URL } from "./constants";

// Server-side client — uses Docker internal network URL
export function createServerClient(): PocketBase {
  return new PocketBase(POCKETBASE_URL);
}

// Client-side singleton — uses public URL (browser → nginx → PocketBase)
let clientInstance: PocketBase | null = null;

export function createBrowserClient(): PocketBase {
  if (clientInstance) return clientInstance;
  clientInstance = new PocketBase(POCKETBASE_PUBLIC_URL);
  clientInstance.autoCancellation(false);
  return clientInstance;
}

// Check if an admin user is currently logged in
export function isAdminLoggedIn(pb: PocketBase): boolean {
  return pb.authStore.isValid;
}

// Helper: fetch all active records for a collection (server-side SSR use)
export async function getActiveRecords(
  collection: string,
  options?: { sort?: string }
): Promise<Record<string, unknown>[]> {
  const pb = createServerClient();
  try {
    const result = await pb.collection(collection).getFullList({
      filter: "active = true",
      sort: options?.sort ?? "order",
    });
    return result;
  } catch {
    return [];
  }
}
