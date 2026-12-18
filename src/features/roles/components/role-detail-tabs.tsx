"use client";

import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AuditEntry } from "@/features/audit/types";
import type { Paginated } from "@/types/api";
import type { PermissionGroup, RoleDetail } from "../types";
import { RoleHistoryPanel } from "./role-history-panel";
import { RoleHoldersPanel } from "./role-holders-panel";

// Inactive panels stay mounted so the uncontrolled inputs keep their values across tabs.
const PANEL_CLASS = "data-[state=inactive]:hidden";

type RoleDetailTabsProps = {
  role: RoleDetail;
  groups: PermissionGroup[];
  /** `null` when the user cannot read the audit log: the tab is then hidden. */
  history: Paginated<AuditEntry> | null;
  tab: string;
  onTabChange: (tab: string) => void;
  /** The info and permission editor. */
  children: React.ReactNode;
};

export function RoleDetailTabs({
  role,
  groups,
  history,
  tab,
  onTabChange,
  children,
}: RoleDetailTabsProps) {
  return (
    <Tabs value={tab} onValueChange={onTabChange} className="space-y-4">
      <TabsList aria-label="Nội dung vai trò">
        <TabsTrigger value="info">
          {/* One text run, so the trigger's flex gap does not split the label. */}
          <span>
            Thông tin<span className="hidden sm:inline"> &amp; Phân quyền</span>
          </span>
        </TabsTrigger>
        <TabsTrigger value="holders">
          Người được giao
          <span className="font-mono text-[11px] text-muted-foreground">{role.holderCount}</span>
        </TabsTrigger>
        {history && <TabsTrigger value="history">Nhật ký</TabsTrigger>}
      </TabsList>

      <TabsContent value="info" forceMount className={PANEL_CLASS}>
        {children}
      </TabsContent>

      <TabsContent value="holders">
        <RoleHoldersPanel role={role} />
      </TabsContent>

      {history && (
        <TabsContent value="history">
          <Card className="p-6">
            <RoleHistoryPanel roleId={role.id} initial={history} groups={groups} />
          </Card>
        </TabsContent>
      )}
    </Tabs>
  );
}
