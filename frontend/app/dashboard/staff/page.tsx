import { Workspace } from "@/components/dashboards/workspace";

export default function StaffDashboardPage() {
  return (
    <div className="schoolos-ui">
      <Workspace initialRole="Teacher" />
    </div>
  );
}
