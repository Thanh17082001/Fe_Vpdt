import { MobileNav } from "../sidebar/mobile-nav";
import { ThemeToggle } from "../theme-toggle";
import { ThemeCustomizer } from "./theme-customizer";
import { UserMenu } from "./user-menu";

export function Header() {
  return (
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <MobileNav />
      <div className="ml-auto flex items-center gap-2">
        <ThemeCustomizer />
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
}
