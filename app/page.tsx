"use client"

import { colors, typography, spacing } from "@/src/theme"

export default function Page() {
  return (
    <main
      style={{
        backgroundColor: colors.background,
        color: colors.neutral[0],
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: `${spacing.xl}px`,
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Classification Banner */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          backgroundColor: colors.critical,
          padding: `${spacing.xs}px 0`,
          textAlign: "center",
          fontSize: `${typography.sizes.xs}px`,
          fontWeight: "bold",
          letterSpacing: "2px",
          color: colors.neutral[0],
        }}
      >
        TS/SCI - TOP SECRET/SCI
      </div>

      <div style={{ marginTop: `${spacing.massive * 2}px` }}>
        {/* Header */}
        <div
          style={{
            marginBottom: `${spacing.xl}px`,
            textAlign: "center",
            borderBottom: `2px solid ${colors.primary}`,
            paddingBottom: `${spacing.lg}px`,
          }}
        >
          <h1
            style={{
              fontSize: `${typography.sizes.xxxl}px`,
              fontWeight: "bold",
              color: colors.primary,
              margin: 0,
              letterSpacing: "2px",
              marginBottom: `${spacing.md}px`,
            }}
          >
            LEO-TACTICAL
          </h1>
          <p
            style={{
              fontSize: `${typography.sizes.md}px`,
              color: colors.neutral[700],
              margin: 0,
              marginBottom: `${spacing.sm}px`,
              letterSpacing: "1px",
            }}
          >
            Law Enforcement Operations Platform
          </p>
          <p
            style={{
              fontSize: `${typography.sizes.sm}px`,
              color: colors.neutral[700],
              margin: 0,
            }}
          >
            Real-time Tactical Intelligence & Field Operations Management
          </p>
        </div>

        {/* Features Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: `${spacing.lg}px`,
            marginBottom: `${spacing.xl}px`,
            maxWidth: "1200px",
          }}
        >
          {[
            {
              icon: "🎯",
              title: "Biometric Identity Verification",
              desc: "3D pose estimation & facial recognition for secure officer authentication",
            },
            {
              icon: "📍",
              title: "Live Suspect Tracking",
              desc: "Real-time map visualization with route prediction and geofence alerts",
            },
            {
              icon: "📋",
              title: "Incident Management",
              desc: "Field documentation with GPS geo-tagging and suspect associations",
            },
            {
              icon: "🔒",
              title: "Evidence Vault",
              desc: "AES-256 encrypted media storage with immutable chain of custody",
            },
            {
              icon: "🚨",
              title: "Alert System",
              desc: "Real-time notifications for watchlist matches and location breaches",
            },
            {
              icon: "⚙️",
              title: "Offline Sync",
              desc: "Priority-based queue with automatic sync when connectivity restored",
            },
            {
              icon: "📊",
              title: "Audit Logging",
              desc: "Immutable audit trail for all officer actions and data access",
            },
            {
              icon: "🎮",
              title: "Feature Flags",
              desc: "Role-based access control with dynamic feature management",
            },
          ].map((feature, idx) => (
            <div
              key={idx}
              style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.surfaceLight}`,
                borderRadius: "8px",
                padding: `${spacing.lg}px`,
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget as HTMLElement
                el.style.borderColor = colors.primary
                el.style.boxShadow = `0 0 20px rgba(0, 255, 136, 0.2)`
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget as HTMLElement
                el.style.borderColor = colors.surfaceLight
                el.style.boxShadow = "none"
              }}
            >
              <div style={{ fontSize: "32px", marginBottom: `${spacing.md}px` }}>{feature.icon}</div>
              <h3
                style={{
                  fontSize: `${typography.sizes.md}px`,
                  fontWeight: "bold",
                  color: colors.primary,
                  margin: 0,
                  marginBottom: `${spacing.sm}px`,
                }}
              >
                {feature.title}
              </h3>
              <p
                style={{
                  fontSize: `${typography.sizes.sm}px`,
                  color: colors.neutral[700],
                  margin: 0,
                  lineHeight: "1.5",
                }}
              >
                {feature.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Tech Stack */}
        <div
          style={{
            backgroundColor: colors.surfaceLight,
            border: `1px solid ${colors.surfaceLight}`,
            borderRadius: "8px",
            padding: `${spacing.lg}px`,
            marginBottom: `${spacing.xl}px`,
          }}
        >
          <h3
            style={{
              fontSize: `${typography.sizes.lg}px`,
              fontWeight: "bold",
              color: colors.primary,
              margin: 0,
              marginBottom: `${spacing.md}px`,
              letterSpacing: "1px",
              textTransform: "uppercase",
            }}
          >
            Platform Architecture
          </h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: `${spacing.md}px`,
              fontSize: `${typography.sizes.sm}px`,
              color: colors.neutral[700],
            }}
          >
            <div>
              <strong style={{ color: colors.primary }}>Authentication</strong>
              <p style={{ margin: `${spacing.xs}px 0 0 0` }}>Biometric + Password-Based</p>
            </div>
            <div>
              <strong style={{ color: colors.primary }}>Database</strong>
              <p style={{ margin: `${spacing.xs}px 0 0 0` }}>Offline-First SQLite + Sync</p>
            </div>
            <div>
              <strong style={{ color: colors.primary }}>Security</strong>
              <p style={{ margin: `${spacing.xs}px 0 0 0` }}>AES-256-GCM Encryption</p>
            </div>
            <div>
              <strong style={{ color: colors.primary }}>AI/ML</strong>
              <p style={{ margin: `${spacing.xs}px 0 0 0` }}>MediaPipe 3D Pose + Face Recognition</p>
            </div>
            <div>
              <strong style={{ color: colors.primary }}>APIs</strong>
              <p style={{ margin: `${spacing.xs}px 0 0 0` }}>RESTful with Queue Management</p>
            </div>
            <div>
              <strong style={{ color: colors.primary }}>Compliance</strong>
              <p style={{ margin: `${spacing.xs}px 0 0 0` }}>Immutable Audit Trails</p>
            </div>
          </div>
        </div>

        {/* Phases */}
        <div
          style={{
            marginBottom: `${spacing.xl}px`,
          }}
        >
          <h3
            style={{
              fontSize: `${typography.sizes.lg}px`,
              fontWeight: "bold",
              color: colors.primary,
              margin: 0,
              marginBottom: `${spacing.md}px`,
              letterSpacing: "1px",
              textTransform: "uppercase",
            }}
          >
            Implementation Phases
          </h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              gap: `${spacing.md}px`,
            }}
          >
            {[
              { num: "1", title: "Foundation", status: "✓" },
              { num: "2", title: "Identity", status: "✓" },
              { num: "3", title: "Tracking", status: "✓" },
              { num: "4", title: "Incidents", status: "✓" },
              { num: "5", title: "Sync & Alerts", status: "✓" },
              { num: "6", title: "Audit & Flags", status: "✓" },
              { num: "7", title: "UI Theme", status: "✓" },
            ].map((phase) => (
              <div
                key={phase.num}
                style={{
                  backgroundColor: colors.surface,
                  border: `1px solid ${colors.primary}`,
                  borderRadius: "6px",
                  padding: `${spacing.md}px`,
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontSize: "24px",
                    fontWeight: "bold",
                    color: colors.primary,
                    marginBottom: `${spacing.sm}px`,
                  }}
                >
                  Phase {phase.num}
                </div>
                <div
                  style={{
                    fontSize: `${typography.sizes.sm}px`,
                    color: colors.neutral[700],
                    marginBottom: `${spacing.sm}px`,
                  }}
                >
                  {phase.title}
                </div>
                <div
                  style={{
                    fontSize: "18px",
                    color: colors.success,
                  }}
                >
                  {phase.status}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Info Box */}
        <div
          style={{
            backgroundColor: colors.surface,
            border: `1px solid ${colors.surfaceLight}`,
            borderRadius: "8px",
            padding: `${spacing.lg}px`,
            maxWidth: "800px",
          }}
        >
          <p
            style={{
              fontSize: `${typography.sizes.sm}px`,
              color: colors.neutral[700],
              lineHeight: "1.6",
              margin: 0,
            }}
          >
            <strong style={{ color: colors.primary }}>Note:</strong> This is a law enforcement tactical operations
            platform built as a React Native mobile application. The platform includes biometric authentication,
            real-time suspect tracking, field incident reporting with encrypted evidence storage, offline-first
            synchronization with priority queuing, comprehensive audit logging, and role-based feature access control.
          </p>
        </div>
      </div>

      {/* Classification Footer */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: colors.critical,
          padding: `${spacing.xs}px 0`,
          textAlign: "center",
          fontSize: `${typography.sizes.xs}px`,
          fontWeight: "bold",
          letterSpacing: "2px",
          color: colors.neutral[0],
        }}
      >
        TS/SCI - TOP SECRET/SCI
      </div>
    </main>
  )
}
