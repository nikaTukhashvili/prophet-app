/**
 * Phase 4: Payout Engine
 *
 * Proportional pool: payout = (userStake / totalWinningBets) * totalPool
 * Minimum: winners get at least their stake when pool allows (totalPool >= totalWinningBets).
 * Edge cases: no winners, single bettor, multiple bets per user, pool < totalWinningBets.
 */

export type WinningBet = { betId: string; userId: string; amount: number };

export type PayoutResult = {
  userPayouts: Map<string, number>;
  betPayouts: Map<string, number>;
};

export function calculatePayouts(
  winningBets: WinningBet[],
  totalPool: number
): PayoutResult {
  const userPayouts = new Map<string, number>();
  const betPayouts = new Map<string, number>();

  if (winningBets.length === 0) {
    return { userPayouts, betPayouts };
  }

  const totalWinningBets = winningBets.reduce((sum, b) => sum + b.amount, 0);
  if (totalWinningBets === 0) return { userPayouts, betPayouts };

  const poolAllowsMinimum = totalPool >= totalWinningBets;

  const userStakes = new Map<string, number>();
  const userBets = new Map<string, WinningBet[]>();
  for (const bet of winningBets) {
    userStakes.set(bet.userId, (userStakes.get(bet.userId) ?? 0) + bet.amount);
    const list = userBets.get(bet.userId) ?? [];
    list.push(bet);
    userBets.set(bet.userId, list);
  }

  let distributed = 0;
  const userTotals = new Map<string, number>();

  for (const [userId, stake] of Array.from(userStakes.entries())) {
    const proportionalPayout = (stake / totalWinningBets) * totalPool;
    const payout = poolAllowsMinimum
      ? Math.max(stake, Math.floor(proportionalPayout))
      : Math.floor(proportionalPayout);
    userTotals.set(userId, payout);
    userPayouts.set(userId, payout);
    distributed += payout;
  }

  let remainder = totalPool - distributed;
  if (remainder > 0) {
    const sortedByStake = Array.from(userStakes.entries()).sort((a, b) => b[1] - a[1]);
    for (const [userId] of sortedByStake) {
      if (remainder <= 0) break;
      const current = userPayouts.get(userId)!;
      userPayouts.set(userId, current + 1);
      userTotals.set(userId, current + 1);
      remainder--;
    }
  }

  for (const [userId, totalPayout] of Array.from(userTotals.entries())) {
    const bets = userBets.get(userId)!;
    const userStake = userStakes.get(userId)!;
    let assigned = 0;
    for (let i = 0; i < bets.length; i++) {
      const bet = bets[i];
      const isLast = i === bets.length - 1;
      const betPayout = isLast
        ? totalPayout - assigned
        : Math.floor((bet.amount / userStake) * totalPayout);
      betPayouts.set(bet.betId, betPayout);
      assigned += betPayout;
    }
  }

  return { userPayouts, betPayouts };
}
