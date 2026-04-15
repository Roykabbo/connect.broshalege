import webpush from 'web-push';
import { prisma } from '../database/prisma';

let initialized = false;

export function initWebPush(publicKey: string, privateKey: string, contactEmail: string) {
  webpush.setVapidDetails(`mailto:${contactEmail}`, publicKey, privateKey);
  initialized = true;
}

export async function sendPushToUser(
  userId: string,
  payload: { title: string; body: string; url?: string; tag?: string }
) {
  if (!initialized) return;

  const subscriptions = await prisma.pushSubscription.findMany({ where: { user_id: userId } });

  await Promise.allSettled(
    subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          JSON.stringify(payload)
        );
      } catch (err: any) {
        // Subscription expired or invalid — remove it
        if (err.statusCode === 410 || err.statusCode === 404) {
          await prisma.pushSubscription.delete({ where: { id: sub.id } }).catch(() => {});
        }
      }
    })
  );
}
