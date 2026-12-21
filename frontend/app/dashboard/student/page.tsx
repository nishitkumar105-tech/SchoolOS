import { Workspace } from "@/components/dashboards/workspace";

export default function StudentDashboardPage() {
  return (
    <div className="schoolos-ui">
      <Workspace initialRole="Student" />
    </div>
  );
}
