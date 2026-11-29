// Sensor readings + alerts repositories
import { getAll, update, createWithId, remove, where, orderBy, limit } from "../firestore";
import type { SensorReading, Alert } from "../../../types";

const READINGS = "sensorReadings";
const ALERTS = "alerts";

export async function listReadingsForHive(ownerId: string, hiveId: string, lim = 200): Promise<SensorReading[]> {
  return getAll<SensorReading>(READINGS, [
    where("ownerId", "==", ownerId),
    where("hiveId", "==", hiveId),
    orderBy("timestamp", "desc"),
    limit(lim),
  ]);
}
export async function listReadingsByMetric(ownerId: string, hiveId: string, metric: string, lim = 200): Promise<SensorReading[]> {
  return getAll<SensorReading>(READINGS, [
    where("ownerId", "==", ownerId),
    where("hiveId", "==", hiveId),
    where("metric", "==", metric),
    orderBy("timestamp", "desc"),
    limit(lim),
  ]);
}
export async function addReading(ownerId: string, data: Omit<SensorReading, "id" | "ownerId">): Promise<string> {
  const id = crypto.randomUUID();
  await createWithId(READINGS, id, { ...data, ownerId });
  return id;
}

export async function listMyAlerts(ownerId: string): Promise<Alert[]> {
  return getAll<Alert>(ALERTS, [
    where("ownerId", "==", ownerId),
    orderBy("createdAt", "desc"),
  ]);
}
export async function listUnreadAlerts(ownerId: string): Promise<Alert[]> {
  return getAll<Alert>(ALERTS, [
    where("ownerId", "==", ownerId),
    where("read", "==", false),
    orderBy("createdAt", "desc"),
  ]);
}
export async function createAlert(ownerId: string, data: Omit<Alert, "id" | "ownerId" | "createdAt" | "updatedAt">): Promise<string> {
  const id = crypto.randomUUID();
  await createWithId(ALERTS, id, { ...data, ownerId });
  return id;
}
export async function updateAlert(id: string, patch: Partial<Alert>): Promise<void> {
  await update(ALERTS, id, patch);
}
export async function deleteAlert(id: string): Promise<void> {
  await remove(ALERTS, id);
}
