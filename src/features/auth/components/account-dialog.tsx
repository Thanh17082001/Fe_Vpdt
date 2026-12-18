"use client";

import { useRouter } from "next/navigation";
import { Callout } from "@/components/ui/callout";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Session } from "@/types/session";
import { ACCOUNT_TAB_LABEL, ACCOUNT_TABS, isAccountTab, type AccountTab } from "../types";
import { AccountHeader } from "./account-header";
import { AccountInfo } from "./account-info";
import { ACCOUNT_TAB_ICON } from "./account-tab-icon";
import { ChangePasswordForm } from "./change-password-form";

type AccountDialogProps = {
  session: Session;
  /** Open tab; `null` closes the dialog. */
  tab: AccountTab | null;
  onTabChange: (tab: AccountTab) => void;
  onClose: () => void;
};

/** Same height for both tabs, so switching does not make the dialog jump. */
const PANEL_CLASS = "mt-5 sm:min-h-[460px]";

/** "Tài khoản của tôi": profile and password change without leaving the current page. */
export function AccountDialog({ session, tab, onTabChange, onClose }: AccountDialogProps) {
  const router = useRouter();

  // The session stays valid after the change, but `/me` (mustChangePassword) must be re-read.
  const handlePasswordChanged = () => {
    onClose();
    router.refresh();
  };

  return (
    <Dialog open={tab !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl gap-0 p-0">
        <AccountHeader session={session} />
        <Tabs
          value={tab ?? "info"}
          onValueChange={(value) => isAccountTab(value) && onTabChange(value)}
          className="px-6 pb-6 pt-5"
        >
          <TabsList aria-label="Tài khoản của tôi" className="grid w-full grid-cols-2">
            {ACCOUNT_TABS.map((value) => {
              const Icon = ACCOUNT_TAB_ICON[value];
              return (
                <TabsTrigger key={value} value={value} className="justify-center">
                  <Icon aria-hidden />
                  {ACCOUNT_TAB_LABEL[value]}
                </TabsTrigger>
              );
            })}
          </TabsList>
          <TabsContent value="info" className={PANEL_CLASS}>
            <AccountInfo session={session} />
          </TabsContent>
          <TabsContent value="password" className={PANEL_CLASS}>
            <div className="space-y-4">
              <Callout>
                Sau khi đổi, các thiết bị khác sẽ bị đăng xuất. Phiên hiện tại vẫn giữ nguyên.
              </Callout>
              <ChangePasswordForm onSuccess={handlePasswordChanged} onCancel={onClose} />
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
