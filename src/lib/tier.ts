import { type UserTier, TIER_LIMITS } from '@/types/analysis';

export function canAnalyze(
  tier: UserTier,
  messageCount: number,
  todayAnalysesCount: number
): { allowed: boolean; reason?: string } {
  const limits = TIER_LIMITS[tier];

  if (messageCount > limits.messagesPerAnalysis) {
    return {
      allowed: false,
      reason: `Your ${tier} plan supports up to ${limits.messagesPerAnalysis} messages per analysis. You have ${messageCount}.`,
    };
  }

  if (todayAnalysesCount >= limits.analysesPerDay) {
    return {
      allowed: false,
      reason: `You've reached your daily limit of ${limits.analysesPerDay} analyses. Upgrade for unlimited.`,
    };
  }

  return { allowed: true };
}
