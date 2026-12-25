import { PartyPopper, PiggyBank, Scale, type LucideIcon } from "lucide-react";
import type { SpendingType } from "../../utils/db.ts";

export const TASTE_ICONS: Record<SpendingType, LucideIcon> = {
  saving: PiggyBank,
  balanced: Scale,
  relaxed: PartyPopper,
};
