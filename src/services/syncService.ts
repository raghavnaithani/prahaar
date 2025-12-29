/**
 * OFFLINE SYNC SERVICE
 * Manages offline-first data synchronization with conflict resolution
 */

import { getDatabase } from "@/src/db/migrations"

export interface SyncQueueItem {
  id: string
  type: string
  operation: "create" | "update" | "delete"
  data: Record<string, any>
  priority: "low" | "normal" | "high"
  status: "pending" | "syncing" | "synced" | "failed"
  retries: number
  lastError?: string
}

class SyncService {
  async addToQueue(
    deviceId: string,
    type: string,
    operation: "create" | "update" | "delete",
    data: Record<string, any>,
    priority: "low" | "normal" | "high" = "normal",
  ): Promise<void> {
    const db = getDatabase()
    const id = `SYNC_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          `INSERT INTO sync_queue (id, deviceId, type, operation, data, priority, status, retries, createdAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [id, deviceId, type, operation, JSON.stringify(data), priority, "pending", 0, Date.now()],
          () => resolve(),
          (_, error) => {
            reject(error)
            return false
          },
        )
      })
    })
  }

  async getQueue(deviceId: string): Promise<SyncQueueItem[]> {
    const db = getDatabase()

    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          `SELECT * FROM sync_queue WHERE deviceId = ? AND status IN ('pending', 'failed')
           ORDER BY priority DESC, createdAt ASC`,
          [deviceId],
          (_, { rows }) => {
            const items: SyncQueueItem[] = []
            for (let i = 0; i < rows.length; i++) {
              const row = rows.item(i)
              items.push({
                id: row.id,
                type: row.type,
                operation: row.operation,
                data: JSON.parse(row.data),
                priority: row.priority,
                status: row.status,
                retries: row.retries,
                lastError: row.lastError,
              })
            }
            resolve(items)
          },
          (_, error) => {
            reject(error)
            return false
          },
        )
      })
    })
  }

  async markSynced(itemId: string): Promise<void> {
    const db = getDatabase()

    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          `UPDATE sync_queue SET status = 'synced', processedAt = ? WHERE id = ?`,
          [Date.now(), itemId],
          () => resolve(),
          (_, error) => {
            reject(error)
            return false
          },
        )
      })
    })
  }

  async markFailed(itemId: string, error: string): Promise<void> {
    const db = getDatabase()

    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          `UPDATE sync_queue SET status = 'failed', lastError = ?, retries = retries + 1 WHERE id = ?`,
          [error, itemId],
          () => resolve(),
          (_, error) => {
            reject(error)
            return false
          },
        )
      })
    })
  }

  async clearOldSync(olderThanDays = 7): Promise<void> {
    const db = getDatabase()
    const threshold = Date.now() - olderThanDays * 24 * 60 * 60 * 1000

    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          `DELETE FROM sync_queue WHERE status = 'synced' AND processedAt < ?`,
          [threshold],
          () => resolve(),
          (_, error) => {
            reject(error)
            return false
          },
        )
      })
    })
  }
}

export const syncService = new SyncService()
