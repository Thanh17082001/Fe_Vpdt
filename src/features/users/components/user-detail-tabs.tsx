"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type UserDetailTab = { value: string; label: string; content: React.ReactNode };

/** Tab shell; each panel is rendered on the server and only tabs the viewer may see are passed. */
export function UserDetailTabs({ tabs }: { tabs: UserDetailTab[] }) {
  return (
    <Tabs defaultValue={tabs[0]?.value} className="space-y-4">
      <TabsList>
        {tabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value}>
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
