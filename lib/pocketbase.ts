import PocketBase from 'pocketbase';

const PB_URL = (process.env.POCKETBASE_URL || 'http://pocketbase-ah5cdedvsgs5tup87hw357ao.62.171.140.170.sslip.io').replace(/\/+$/, '');
const PB_EMAIL = process.env.POCKETBASE_ADMIN_EMAIL || 'osama@osama.com';
const PB_PASSWORD = process.env.POCKETBASE_ADMIN_PASSWORD || '1234567890';

export function createPocketBaseClient(): PocketBase {
  const client = new PocketBase(PB_URL);
  client.autoCancellation(false);
  return client;
}

export const pb = createPocketBaseClient();

export async function getAuthenticatedPocketBase(): Promise<PocketBase> {
  const client = createPocketBaseClient();
  try {
    // Try PocketBase 0.23+ _superusers
    await client.collection('_superusers').authWithPassword(PB_EMAIL, PB_PASSWORD);
  } catch (err) {
    try {
      // Fallback for PocketBase < 0.23 admins
      await client.admins.authWithPassword(PB_EMAIL, PB_PASSWORD);
    } catch (e) {
      console.error('PocketBase authentication failed on both _superusers and admins:', e);
    }
  }
  return client;
}
