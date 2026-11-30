import type { AuditAction } from "@/backend/modules/audit/auditStore";
import type { FinanceDashboardState } from "./types";

const auditedCollections = [
  { key: "transaksi", label: "Transaksi Kas", identifier: "noNota" },
  { key: "invoice", label: "Invoice", identifier: "nomor" },
  { key: "karyawan", label: "Karyawan", identifier: "nama" },
  { key: "penggajian", label: "Penggajian", identifier: "id" },
] as const;

type Entity = Record<string, unknown> & { id: string };

export interface FinanceAuditEvent {
  action: AuditAction;
  target: string;
  details: string;
}

function getEntities(value: unknown): Map<string, Entity> {
  if (!Array.isArray(value)) return new Map();
  return new Map(
    value
      .filter(
        (item): item is Entity =>
          typeof item === "object" &&
          item !== null &&
          "id" in item &&
          typeof item.id === "string",
      )
      .map((item) => [item.id, item]),
  );
}

export function getFinanceAuditEvents(
  previous: FinanceDashboardState,
  next: FinanceDashboardState,
): FinanceAuditEvent[] {
  const events: FinanceAuditEvent[] = [];
  for (const collection of auditedCollections) {
    const oldEntities = getEntities(previous[collection.key]);
    const newEntities = getEntities(next[collection.key]);
    const ids = new Set([...oldEntities.keys(), ...newEntities.keys()]);

    for (const id of ids) {
      const oldEntity = oldEntities.get(id);
      const newEntity = newEntities.get(id);
      if (oldEntity && newEntity && JSON.stringify(oldEntity) === JSON.stringify(newEntity)) {
        continue;
      }

      const action: AuditAction = !oldEntity ? "CREATE" : !newEntity ? "DELETE" : "EDIT";
      const entity = newEntity ?? oldEntity;
      const identifier = String(entity?.[collection.identifier] || id);
      const verb =
        action === "CREATE" ? "ditambahkan" : action === "DELETE" ? "dihapus" : "diperbarui";
      events.push({
        action,
        target: collection.label,
        details: `${collection.label} ${identifier} ${verb}.`,
      });
    }
  }
  return events;
}
