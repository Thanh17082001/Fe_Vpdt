import {
  BriefcaseBusiness,
  Building2,
  IdCard,
  Landmark,
  type LucideIcon,
  Mail,
  Network,
} from "lucide-react";
import { Callout } from "@/components/ui/callout";
import type { Session } from "@/types/session";

const EMPTY = "—";

type InfoItem = { icon: LucideIcon; label: string; value: string };
type InfoGroup = { title: string; items: InfoItem[] };

function infoGroups(session: Session): InfoGroup[] {
  const employee = session.employee;
  return [
    {
      title: "Tài khoản",
      items: [
        { icon: Mail, label: "Email", value: session.email },
        { icon: IdCard, label: "Mã nhân viên", value: employee?.employeeCode ?? EMPTY },
      ],
    },
    {
      title: "Công việc",
      items: [
        { icon: Landmark, label: "Đơn vị", value: session.tenant.name },
        { icon: Building2, label: "Công ty", value: employee?.company.name ?? EMPTY },
        { icon: Network, label: "Phòng ban", value: employee?.department.name ?? EMPTY },
        { icon: BriefcaseBusiness, label: "Chức vụ", value: employee?.position?.name ?? EMPTY },
      ],
    },
  ];
}

/**
 * Read-only profile of the signed-in user. The back end has no self-service `PATCH /me` yet,
 * so changes go through an administrator.
 */
export function AccountInfo({ session }: { session: Session }) {
  return (
    <div className="space-y-5">
      {infoGroups(session).map((group) => (
        <section key={group.title} className="space-y-2">
          <h3 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            {group.title}
          </h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {group.items.map((item) => (
              <InfoTile key={item.label} item={item} />
            ))}
          </div>
        </section>
      ))}
      <Callout>
        Thông tin do quản trị viên quản lý. Cần cập nhật, vui lòng liên hệ quản trị viên.
      </Callout>
    </div>
  );
}

function InfoTile({ item: { icon: Icon, label, value } }: { item: InfoItem }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <Icon className="h-4 w-4" aria-hidden />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] text-muted-foreground">{label}</p>
        <p className="truncate text-sm font-medium text-foreground" title={value}>
          {value}
        </p>
      </div>
    </div>
  );
}
