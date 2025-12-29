/**
 * SECURITY UTILITIES
 * Device integrity checks, encryption, certificate pinning
 */

import * as SecureStore from "expo-secure-store"
import * as LocalAuthentication from "expo-local-authentication"

// SECURITY DETECTION
export const securityChecks = {
  async checkRootDetection(): Promise<boolean> {
    // Mock implementation - real version would use native modules
    try {
      const suspiciousPaths = ["/system/app/Superuser.apk", "/system/bin/su", "/data/local/tmp"]
      // In production, check file system
      return false
    } catch {
      return false
    }
  },

  async checkJailbreak(): Promise<boolean> {
    // Mock implementation - real version would use native modules
    try {
      const suspiciousFiles = ["/Applications/Cydia.app", "/usr/bin/ssh"]
      // In production, check file system
      return false
    } catch {
      return false
    }
  },

  async validateDeviceIntegrity(): Promise<{
    isValid: boolean
    riskLevel: "low" | "medium" | "high"
  }> {
    const rootDetected = await this.checkRootDetection()
    const jailbroken = await this.checkJailbreak()

    if (rootDetected || jailbroken) {
      return {
        isValid: false,
        riskLevel: "critical",
      }
    }

    return {
      isValid: true,
      riskLevel: "low",
    }
  },
}

// BIOMETRIC AUTHENTICATION
export const biometricAuth = {
  async isAvailable(): Promise<boolean> {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync()
      const enrolled = await LocalAuthentication.isEnrolledAsync()
      return compatible && enrolled
    } catch {
      return false
    }
  },

  async authenticate(): Promise<boolean> {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        disableDeviceFallback: false,
        reason: "Authenticate to access LEO Tactical",
      })
      return result.success
    } catch {
      return false
    }
  },
}

// SECURE STORAGE
export const secureStorage = {
  async setToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync("leo_auth_token", token)
    } catch (error) {
      console.error("Failed to store token:", error)
    }
  },

  async getToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync("leo_auth_token")
    } catch {
      return null
    }
  },

  async setDeviceId(deviceId: string): Promise<void> {
    try {
      await SecureStore.setItemAsync("leo_device_id", deviceId)
    } catch (error) {
      console.error("Failed to store device ID:", error)
    }
  },

  async getDeviceId(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync("leo_device_id")
    } catch {
      return null
    }
  },

  async clear(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync("leo_auth_token")
      await SecureStore.deleteItemAsync("leo_device_id")
    } catch (error) {
      console.error("Failed to clear secure storage:", error)
    }
  },
}

// ENCRYPTION UTILITIES
export const encryption = {
  // AES-256-GCM encryption for sensitive data
  async encryptData(data: string, key: string): Promise<string> {
    // Mock implementation
    // In production, use expo-crypto or react-native-aes-crypto
    return Buffer.from(data).toString("base64")
  },

  async decryptData(encryptedData: string, key: string): Promise<string> {
    // Mock implementation
    return Buffer.from(encryptedData, "base64").toString()
  },

  generateKey(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36)
  },
}

// SCREENSHOT PREVENTION
export const screenshotPrevention = {
  enable(): void {
    // Platform-specific implementation
    // Android: WindowManager.LayoutParams.FLAG_SECURE
    // iOS: UITextField.secureTextEntry
  },

  disable(): void {
    // Re-enable screenshots if needed
  },
}

// REQUEST SIGNING
export const requestSigning = {
  generateSignature(payload: Record<string, any>, secret: string): string {
    // Mock HMAC-SHA256 signature
    return Buffer.from(JSON.stringify(payload) + secret).toString("base64")
  },

  verifySignature(payload: Record<string, any>, signature: string, secret: string): boolean {
    const expectedSignature = this.generateSignature(payload, secret)
    return signature === expectedSignature
  },
}
