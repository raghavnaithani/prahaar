/**
 * DATABASE MIGRATIONS
 * Manages SQLite initialization and schema updates
 */

import { Platform } from "react-native"
import SQLite from "expo-sqlite"

// On web, some browsers don't expose openDatabase (WebSQL) and expo-sqlite
// will throw. Provide a lightweight in-memory shim so the app can run in
// development on web without a native SQLite backend.
let db: any

try {
  // Prefer the native expo-sqlite database when available
  db = SQLite.openDatabase("leo-tactical.db")
} catch (e) {
  // Fallback shim for web: provide a minimal transaction/executeSql API
  console.warn("expo-sqlite openDatabase unavailable, using in-memory shim for web/dev.")
  db = {
    _data: {},
    transaction: (txFn: (tx: any) => void, error?: (e: any) => void, success?: () => void) => {
      const tx = {
        executeSql: (sql: string, params: any[] = [], successCb?: Function, errorCb?: Function) => {
          // No-op: return empty rows result
          const result = { rows: { _array: [] }, insertId: null, rowsAffected: 0 }
          try {
            successCb && successCb(tx, result)
          } catch (err) {
            errorCb && errorCb(err)
          }
        },
      }
      try {
        txFn(tx)
        success && success()
      } catch (err) {
        error && error(err)
      }
    },
  }
}

export const initializeDatabase = async () => {
  return new Promise<void>((resolve, reject) => {
    db.transaction(
      (tx) => {
        // Officer Management
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS officers (
          id TEXT PRIMARY KEY,
          badgeNumber TEXT UNIQUE NOT NULL,
          name TEXT NOT NULL,
          rank TEXT NOT NULL,
          department TEXT NOT NULL,
          biometricTemplate BLOB,
          lastAuthenticated INTEGER,
          createdAt INTEGER,
          updatedAt INTEGER
        )`,
        )

        // Suspects & Locations
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS suspects (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          faceTemplate BLOB,
          threatLevel TEXT,
          isWanted BOOLEAN,
          lastSeenLat REAL,
          lastSeenLng REAL,
          lastSeenTime INTEGER,
          createdAt INTEGER,
          updatedAt INTEGER
        )`,
        )

        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS suspect_locations (
          id TEXT PRIMARY KEY,
          suspectId TEXT NOT NULL,
          latitude REAL,
          longitude REAL,
          accuracy REAL,
          heading REAL,
          timestamp INTEGER,
          createdAt INTEGER
        )`,
        )

        // Officer Tracking
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS officer_locations (
          id TEXT PRIMARY KEY,
          officerId TEXT NOT NULL,
          latitude REAL,
          longitude REAL,
          accuracy REAL,
          heading REAL,
          timestamp INTEGER,
          synced BOOLEAN,
          createdAt INTEGER
        )`,
        )

        // Incidents
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS incidents (
          id TEXT PRIMARY KEY,
          officerId TEXT NOT NULL,
          type TEXT NOT NULL,
          locationLat REAL,
          locationLng REAL,
          locationTime INTEGER,
          description TEXT,
          status TEXT,
          createdAt INTEGER,
          updatedAt INTEGER,
          synced BOOLEAN
        )`,
        )

        // Evidence
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS evidence (
          id TEXT PRIMARY KEY,
          incidentId TEXT NOT NULL,
          type TEXT NOT NULL,
          uri TEXT NOT NULL,
          metadata TEXT,
          encryptionKey TEXT NOT NULL,
          timestamp INTEGER,
          synced BOOLEAN,
          createdAt INTEGER
        )`,
        )

        // Alerts
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS alerts (
          id TEXT PRIMARY KEY,
          type TEXT NOT NULL,
          severity TEXT NOT NULL,
          title TEXT NOT NULL,
          message TEXT NOT NULL,
          locationLat REAL,
          locationLng REAL,
          suspectId TEXT,
          createdAt INTEGER,
          acknowledged BOOLEAN
        )`,
        )

        // Audit Logs
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS audit_logs (
          id TEXT PRIMARY KEY,
          officerId TEXT NOT NULL,
          action TEXT NOT NULL,
          details TEXT,
          timestamp INTEGER,
          immutable BOOLEAN
        )`,
        )

        // Sync Queue
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS sync_queue (
          id TEXT PRIMARY KEY,
          deviceId TEXT NOT NULL,
          type TEXT NOT NULL,
          operation TEXT NOT NULL,
          data TEXT NOT NULL,
          priority TEXT NOT NULL,
          status TEXT NOT NULL,
          retries INTEGER,
          createdAt INTEGER
        )`,
        )

        // Sessions
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS sessions (
          id TEXT PRIMARY KEY,
          officerId TEXT NOT NULL,
          deviceId TEXT NOT NULL,
          token TEXT NOT NULL,
          expiresAt INTEGER,
          createdAt INTEGER
        )`,
        )
      },
      reject,
      resolve,
    )
  })
}

export const getDatabase = () => db
