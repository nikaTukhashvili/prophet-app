export type AchievementBadgeProps = {
  name: string;
  description: string | null;
  icon: string | null;
  tier: string;
  unlocked: boolean;
  unlockedAt?: string | null;
};

const TIER_STYLES: Record<string, string> = {
  GOLD: "border-gold/40 bg-gold/10",
  SILVER: "border-ink-muted/30 bg-surface-4/50",
  BRONZE: "border-amber-700/30 bg-amber-950/20",
};

export function AchievementBadge({
  name,
  description,
  icon,
  tier,
  unlocked,
  unlockedAt,
}: AchievementBadgeProps) {
  const tooltip = [name, description].filter(Boolean).join(" — ");
  const tierStyle = unlocked
    ? TIER_STYLES[tier] ?? TIER_STYLES.BRONZE
    : "border-edge bg-surface-2 opacity-50";

  return (
    <div
      className={`flex flex-col items-center gap-2 rounded-xl border p-4 transition-all ${tierStyle} ${
        unlocked ? "hover:scale-[1.03] hover:shadow-lg hover:shadow-black/20" : ""
      }`}
      title={tooltip}
    >
      <span
        className={`text-3xl transition-all ${
          unlocked ? "drop-shadow-sm" : "grayscale opacity-50"
        }`}
        aria-hidden
      >
        {icon ?? "🏆"}
      </span>
      <span
        className={`text-center font-display text-xs font-semibold ${
          unlocked ? "text-ink" : "text-ink-muted"
        }`}
      >
        {name}
      </span>
      {description && (
        <span className="text-center text-[10px] leading-tight text-ink-muted">
          {description}
        </span>
      )}
      {unlockedAt && (
        <span className="font-display text-[10px] text-ink-faint">
          {new Date(unlockedAt).toLocaleDateString()}
        </span>
      )}
    </div>
  );
}
