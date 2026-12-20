import type { ReactNode } from "react";
import { Home, ReceiptText, Search, ShoppingCart, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n";

export type BottomTab = "home" | "search" | "orders";

type ItemProps = {
  icon: ReactNode;
  label: string;
  active?: boolean;
  badge?: number;
  onClick: () => void;
};

function Item({ icon, label, active, badge, onClick }: ItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold transition-colors",
        active ? "text-primary" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {active && <span className="absolute inset-x-6 top-0 h-0.5 rounded-full bg-primary" />}
      <span className="relative">
        {icon}
        {badge ? (
          <span className="absolute -right-2.5 -top-1.5 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
            {badge}
          </span>
        ) : null}
      </span>
      {label}
    </button>
  );
}

export function BottomMenu({
  view,
  onView,
  cartCount,
  activeOrders,
  onCart,
  onAccount,
}: {
  view: BottomTab;
  onView: (v: BottomTab) => void;
  cartCount: number;
  activeOrders: number;
  onCart: () => void;
  onAccount: () => void;
}) {
  const { t } = useLang();
  return (
    <nav
      aria-label={t("मुख्य मेन्यू", "Main menu")}
      className="fixed inset-x-0 bottom-0 z-30 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <div className="mx-auto grid max-w-3xl grid-cols-5">
        <Item
          icon={<Home className="size-5" />}
          label={t("होम", "Home")}
          active={view === "home"}
          onClick={() => onView("home")}
        />
        <Item
          icon={<Search className="size-5" />}
          label={t("खोजें", "Search")}
          active={view === "search"}
          onClick={() => onView("search")}
        />
        <Item
          icon={<ReceiptText className="size-5" />}
          label={t("ऑर्डर", "Orders")}
          active={view === "orders"}
          badge={activeOrders}
          onClick={() => onView("orders")}
        />
        <Item
          icon={<ShoppingCart className="size-5" />}
          label={t("थैला", "Cart")}
          badge={cartCount}
          onClick={onCart}
        />
        <Item icon={<User className="size-5" />} label={t("खाता", "Account")} onClick={onAccount} />
      </div>
    </nav>
  );
}
