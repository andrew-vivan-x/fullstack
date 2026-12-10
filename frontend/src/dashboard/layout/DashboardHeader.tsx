import LogoutButton from "@/auth/components/LogoutButton";

type DashboardHeaderProps = {
  email: string;
  role: string;
};

export default function DashboardHeader({ email, role }: DashboardHeaderProps) {
  return (
    <header className="border-b px-6 py-3 flex items-center justify-between">
      <span className="font-semibold">Admin</span>
      <div className="flex items-center gap-4">
        <span className="text-sm text-muted">
          {email} · {role}
        </span>
        <LogoutButton />
      </div>
    </header>
  );
}