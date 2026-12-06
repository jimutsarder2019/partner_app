"use client";
import { DashboardLayout } from "../../components/organisms/DashboardLayout";
import { User, Bell, Shield } from "lucide-react";
import { useIsLogin } from "@/hooks/use-is-login";

export default function SettingsPage() {
  if (!useIsLogin()) {
    return null;
  }

  return (
    <DashboardLayout>
      <div style={{ marginBottom: "24px" }}>
        <h2
          style={{ fontSize: "24px", fontWeight: "600", marginBottom: "8px" }}
        >
          Settings
        </h2>
        <p style={{ color: "#666", fontSize: "14px" }}>
          Manage your account preferences and system settings
        </p>
      </div>

      <div style={{ display: "grid", gap: "24px" }}>
        <div className="chart-container">
          <div className="chart-header">
            <h3 className="chart-title">
              <User size={20} style={{ marginRight: "8px" }} />
              Profile Settings
            </h3>
          </div>
          <div style={{ padding: "20px 0" }}>
            <div style={{ display: "grid", gap: "16px", maxWidth: "400px" }}>
              <div>
                <label className="input-label">Full Name</label>
                <input className="input-field" defaultValue="Tony Elite" />
              </div>
              <div>
                <label className="input-label">Email</label>
                <input
                  className="input-field"
                  defaultValue="tony@eliteam.com"
                />
              </div>
              <div>
                <label className="input-label">Phone</label>
                <input
                  className="input-field"
                  defaultValue="+1 (555) 123-4567"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <h3 className="chart-title">
              <Bell size={20} style={{ marginRight: "8px" }} />
              Notification Preferences
            </h3>
          </div>
          <div style={{ padding: "20px 0" }}>
            <div style={{ display: "grid", gap: "12px" }}>
              <label
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                <input type="checkbox" defaultChecked />
                Email notifications for new rides
              </label>
              <label
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                <input type="checkbox" defaultChecked />
                SMS alerts for urgent updates
              </label>
              <label
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                <input type="checkbox" />
                Marketing communications
              </label>
            </div>
          </div>
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <h3 className="chart-title">
              <Shield size={20} style={{ marginRight: "8px" }} />
              Security Settings
            </h3>
          </div>
          <div style={{ padding: "20px 0" }}>
            <div style={{ display: "flex", gap: "12px" }}>
              <button
                className="btn-primary"
                style={{ padding: "8px 16px", fontSize: "14px" }}
              >
                Change Password
              </button>
              <button
                className="btn-secondary"
                style={{
                  padding: "8px 16px",
                  fontSize: "14px",
                  border: "1px solid #ddd",
                  borderRadius: "6px",
                }}
              >
                Enable 2FA
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
