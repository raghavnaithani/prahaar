/**
 * AUDIT LOGGING SERVICE
 * Immutable append-only audit trail
 */

import { getDatabase } from "@/src/db/migrations"
import type { Officer } from "@/src/types/index"

export interface AuditLog {
  id: string
  officerId: string
  action: string
  details: Record<string, any>
  timestamp: number
  immutable: boolean
}

class AuditService {
  async logAction(officer: Officer, action: string, details: Record<string, any>): Promise<void> {
    const db = getDatabase()
    const logId = `LOG_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const timestamp = Date.now()

    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          `INSERT INTO audit_logs (id, officerId, action, details, timestamp, immutable)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [logId, officer.id, action, JSON.stringify(details), timestamp, 1],
          () => resolve(),
          (_, error) => {
            reject(error)
            return false
          },
        )
      })
    })
  }

  async getLogs(officerId?: string, limit = 100): Promise<AuditLog[]> {
    const db = getDatabase()

    return new Promise((resolve, reject) => {
      const query = officerId
        ? `SELECT * FROM audit_logs WHERE officerId = ? ORDER BY timestamp DESC LIMIT ?`
        : `SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT ?`

      const params = officerId ? [officerId, limit] : [limit]

      db.transaction((tx) => {
        tx.executeSql(
          query,
          params,
          (_, { rows }) => {
            const logs: AuditLog[] = []
            for (let i = 0; i < rows.length; i++) {
              const row = rows.item(i)
              logs.push({
                id: row.id,
                officerId: row.officerId,
                action: row.action,
                details: JSON.parse(row.details || "{}"),
                timestamp: row.timestamp,
                immutable: row.immutable === 1,
              })
            }
            resolve(logs)
          },
          (_, error) => {
            reject(error)
            return false
          },
        )
      })
    })
  }
}

export const auditService = new AuditService()
