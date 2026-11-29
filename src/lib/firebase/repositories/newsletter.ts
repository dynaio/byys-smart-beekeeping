// Newsletter repository
import { getAll, update, createWithId, where, orderBy } from "../firestore";
import type { NewsletterSubscriber, SubscriberStatus } from "../../../types";

const COLLECTION = "newsletterSubscribers";

export async function subscribeEmail(email: string, source = "footer"): Promise<string> {
  // Find if already exists (basic; for Spark plan, simple collection scan is fine for small lists)
  const existing = await getAll<NewsletterSubscriber>(COLLECTION, [where("email", "==", email)]);
  if (existing.length > 0) {
    const sub = existing[0];
    if (sub.status !== "SUBSCRIBED") {
      await update(COLLECTION, sub.id, { status: "SUBSCRIBED" as SubscriberStatus });
    }
    return sub.id;
  }
  const id = crypto.randomUUID();
  await createWithId(COLLECTION, id, {
    email,
    status: "SUBSCRIBED" as SubscriberStatus,
    source,
  });
  return id;
}

export async function unsubscribeEmail(email: string): Promise<void> {
  const existing = await getAll<NewsletterSubscriber>(COLLECTION, [where("email", "==", email)]);
  if (existing.length > 0) {
    await update(COLLECTION, existing[0].id, { status: "UNSUBSCRIBED" as SubscriberStatus });
  }
}

export async function listSubscribers(opts?: { status?: SubscriberStatus }): Promise<NewsletterSubscriber[]> {
  const constraints = [];
  if (opts?.status) constraints.push(where("status", "==", opts.status));
  constraints.push(orderBy("createdAt", "desc"));
  return getAll<NewsletterSubscriber>(COLLECTION, constraints);
}

export async function updateSubscriber(id: string, patch: Partial<NewsletterSubscriber>): Promise<void> {
  await update(COLLECTION, id, patch);
}
