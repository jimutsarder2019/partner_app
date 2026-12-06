"use client";
import { DashboardLayout } from "../../components/organisms/DashboardLayout";
import { StatCard } from "../../components/atoms/StatCard";
import { FileText, Download, Calendar, BarChart3 } from "lucide-react";
import { useIsLogin } from "@/hooks/use-is-login";

export default function ReportPage() {
  if (!useIsLogin()) {
    return null;
  }

  return (
    <DashboardLayout>
      <div style={{ marginBottom: "24px" }}>
        <h2
          style={{ fontSize: "24px", fontWeight: "600", marginBottom: "8px" }}
        >
          Reports
        </h2>
        <p style={{ color: "#666", fontSize: "14px" }}>
          Generate and download detailed reports
        </p>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Reports"
          value="47"
          icon={<FileText />}
          change="5 generated this week"
        />
        <StatCard
          title="Downloads"
          value="234"
          icon={<Download />}
          change="23 this month"
        />
        <StatCard
          title="Scheduled Reports"
          value="8"
          icon={<Calendar />}
          change="3 pending"
        />
        <StatCard
          title="Data Points"
          value="12.5K"
          icon={<BarChart3 />}
          change="Updated daily"
        />
      </div>

      <div className="chart-container">
        <div className="chart-header">
          <h3 className="chart-title">Report Generation Trends</h3>
          <div style={{ display: "flex", gap: "12px" }}>
            <button
              className="btn-primary"
              style={{ padding: "8px 16px", fontSize: "14px" }}
            >
              Generate Report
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
              Schedule Report
            </button>
          </div>
        </div>
        <div
          style={{
            height: "300px",
            background: "#f8f9fa",
            borderRadius: "4px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#666",
          }}
        >
          Report analytics and generation interface would be here
        </div>
      </div>
    </DashboardLayout>
  );
}
