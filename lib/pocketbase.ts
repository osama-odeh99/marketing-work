import PocketBase from 'pocketbase';

const PB_URL = process.env.POCKETBASE_URL || 'http://pocketbase-ah5cdedvsgs5tup87hw357ao.62.171.140.170.sslip.io';
const PB_EMAIL = process.env.POCKETBASE_ADMIN_EMAIL || 'osama@osama.com';
const PB_PASSWORD = process.env.POCKETBASE_ADMIN_PASSWORD || '1234567890';

// Global singleton for client / server
export const pb = new PocketBase(PB_URL);

let adminAuthPromise: Promise<string> | null = null;

export async function getAuthenticatedPocketBase(): Promise<PocketBase> {
  const store = pb.authStore as any;
  if (store.isValid && (store.isSuperuser || store.isAdmin)) {
    return pb;
  }

  if (!adminAuthPromise) {
    adminAuthPromise = (async () => {
      try {
        await pb.collection('_superusers').authWithPassword(PB_EMAIL, PB_PASSWORD);
        return pb.authStore.token;
      } catch (err) {
        // Fallback for older admin endpoint
        try {
          await pb.admins.authWithPassword(PB_EMAIL, PB_PASSWORD);
          return pb.authStore.token;
        } catch (e) {
          console.error('PocketBase Superuser authentication error:', e);
          return '';
        }
      } finally {
        adminAuthPromise = null;
      }
    })();
  }

  await adminAuthPromise;
  return pb;
}
