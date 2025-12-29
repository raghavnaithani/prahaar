/**
 * BACKGROUND SYNC SERVICE
 * Manages offline queue processing and automatic sync when network becomes available
 */

import NetInfo from "@react-native-community/netinfo"
import { syncService } from "./syncService"
import { apiService } from "./apiService"
import { useAuthStore } from "@/src/store/authStore"

export interface SyncStats {
  totalItems: number
  syncedItems: number
  failedItems: number
  pendingItems: number
  lastSyncTime: number | null
  nextRetryTime: number | null
}

class BackgroundSyncService {
  private isSyncing = false
  private syncInterval: NodeJS.Timeout | null = null
  private networkUnsubscribe: (() => void) | null = null

  async initialize() {
    // Check network state and start sync if online
    const state = await NetInfo.fetch()
    if (state.isConnected) {
      await this.processPendingSync()
    }

    // Monitor network changes
    this.networkUnsubscribe = NetInfo.addEventListener((state) => {
      if (state.isConnected && !this.isSyncing) {
        this.processPendingSync()
      }
    })

    // Set up periodic sync every 30 seconds
    this.syncInterval = setInterval(async () => {
      await this.processPendingSync()
    }, 30000)
  }

  async processPendingSync(): Promise<SyncStats> {
    if (this.isSyncing) return this.getSyncStats()

    const auth = useAuthStore.getState()
    if (!auth.officer) {
      console.log("[v0] Not authenticated, skipping sync")
      return this.getSyncStats()
    }

    this.isSyncing = true
    const stats: SyncStats = {
      totalItems: 0,
      syncedItems: 0,
      failedItems: 0,
      pendingItems: 0,
      lastSyncTime: Date.now(),
      nextRetryTime: null,
    }

    try {
      const queue = await syncService.getQueue(auth.deviceId)
      stats.totalItems = queue.length
      stats.pendingItems = queue.length

      // Sort by priority (high first) then by creation time
      const priorityWeights = { critical: 10, high: 5, normal: 1, low: 0 }
      const sorted = queue.sort((a, b) => {
        const priorityDiff =
          priorityWeights[b.priority as keyof typeof priorityWeights] -
          priorityWeights[a.priority as keyof typeof priorityWeights]
        if (priorityDiff !== 0) return priorityDiff
        return 0 // FIFO if same priority
      })

      // Process each item
      for (const item of sorted) {
        try {
          await this.processSyncItem(item)
          await syncService.markSynced(item.id)
          stats.syncedItems++
          stats.pendingItems--
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : "Unknown error"
          await syncService.markFailed(item.id, errorMsg)
          stats.failedItems++
          stats.pendingItems--

          // Don't retry failed items with high retry count
          if (item.retries > 3) {
            console.error("[v0] Item reached max retries:", item.id)
          }
        }
      }

      // Clean up old synced items (older than 7 days)
      await syncService.clearOldSync(7)

      console.log("[v0] Sync complete:", stats)
    } catch (error) {
      console.error("[v0] Sync error:", error)
      stats.nextRetryTime = Date.now() + 60000 // Retry in 1 minute
    } finally {
      this.isSyncing = false
    }

    return stats
  }

  private async processSyncItem(item: any): Promise<void> {
    switch (item.type) {
      case "incident":
        if (item.operation === "create") {
          await apiService.createIncident(
            item.data.officerId,
            item.data.type,
            item.data.location,
            item.data.description,
          )
        } else if (item.operation === "update") {
          await apiService.updateIncident(item.data.id, item.data)
        }
        break

      case "evidence":
        if (item.operation === "create") {
          await apiService.captureEvidence(item.data.incidentId, item.data.type, item.data.uri)
        }
        break

      case "location":
        if (item.operation === "create") {
          await apiService.updateOfficerLocation(item.data)
        }
        break

      default:
        throw new Error(`Unknown sync type: ${item.type}`)
    }
  }

  async getSyncStats(): Promise<SyncStats> {
    const auth = useAuthStore.getState()
    if (!auth.officer) {
      return {
        totalItems: 0,
        syncedItems: 0,
        failedItems: 0,
        pendingItems: 0,
        lastSyncTime: null,
        nextRetryTime: null,
      }
    }

    const queue = await syncService.getQueue(auth.deviceId)
    const pending = queue.filter((q) => q.status === "pending")
    const failed = queue.filter((q) => q.status === "failed")

    return {
      totalItems: queue.length,
      syncedItems: queue.filter((q) => q.status === "synced").length,
      failedItems: failed.length,
      pendingItems: pending.length,
      lastSyncTime: Date.now(),
      nextRetryTime: null,
    }
  }

  cleanup() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval)
    }
    if (this.networkUnsubscribe) {
      this.networkUnsubscribe()
    }
  }
}

export const backgroundSyncService = new BackgroundSyncService()
