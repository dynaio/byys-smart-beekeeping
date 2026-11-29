// Contact messages repository
import { getAll, update, createWithId, remove, where, orderBy } from "../firestore";
import type { ContactMessage, ContactMessageStatus } from "../../../types";

const COLLECTION = "contactMessages";

export async function createContactMessage(
  msg: Pick<ContactMessage, "name" | "email" | "subject" | "message" | "organization">,
): Promise<string> {
  const id = crypto.randomUUID();
  await createWithId(COLLECTION, id, {
    name: msg.name,
    email: msg.email,
    organization: msg.organization ?? "",
    subject: msg.subject,
    message: msg.message,
    status: "NEW" as ContactMessageStatus,
  });
  return id;
}

export async function listMessages(opts?: { status?: ContactMessageStatus }): Promise<ContactMessage[]> {
  const constraints = [];
  if (opts?.status) constraints.push(where("status", "==", opts.status));
  constraints.push(orderBy("createdAt", "desc"));
  return getAll<ContactMessage>(COLLECTION, constraints);
}

export async function updateMessage(id: string, patch: Partial<ContactMessage>): Promise<void> {
  await update(COLLECTION, id, patch);
}

export async function deleteMessage(id: string): Promise<void> {
  await remove(COLLECTION, id);
}
