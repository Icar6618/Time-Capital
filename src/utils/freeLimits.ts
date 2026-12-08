export type PlanTierId = 'free' | 'plus' | 'ai_lite' | 'ai_pro';

export interface PlanQuota {
  maxCustomChallenges: number;
  maxCustomCategoriesPerModule: number;
  maxCustomDayTemplates: number;
  maxCustomTimerPresets: number;
  maxCustomNoteFolders: number;
  maxActiveFinanceStreams: number;
  maxStartupCalcs: number;
  maxSavedCalculations: number;
  maxActiveCapsules: number;
  maxTrips: number;
  dailyAiRequests: number; // 0 = offline only, -1 = unlimited
  timeEarnBonusPct: number;
  adFree: boolean;
}

export const FREE_LIMITS: PlanQuota = {
  maxCustomChallenges: 2,
  maxCustomCategoriesPerModule: 3, // Schedule, Time Capsule, Travel Gear
  maxCustomDayTemplates: 1,
  maxCustomTimerPresets: 2,
  maxCustomNoteFolders: 2,
  maxActiveFinanceStreams: 2,
  maxStartupCalcs: 10,
  maxSavedCalculations: 3,
  maxActiveCapsules: 2,
  maxTrips: 1,
  dailyAiRequests: 0,
  timeEarnBonusPct: 0,
  adFree: false
};

export const PLUS_LIMITS: PlanQuota = {
  maxCustomChallenges: 10,
  maxCustomCategoriesPerModule: 10,
  maxCustomDayTemplates: 5,
  maxCustomTimerPresets: 5,
  maxCustomNoteFolders: 10,
  maxActiveFinanceStreams: 8,
  maxStartupCalcs: 40,
  maxSavedCalculations: 15,
  maxActiveCapsules: 6,
  maxTrips: 3,
  dailyAiRequests: 10,
  timeEarnBonusPct: 20,
  adFree: true
};

export const AI_LITE_LIMITS: PlanQuota = {
  maxCustomChallenges: 25,
  maxCustomCategoriesPerModule: 25,
  maxCustomDayTemplates: 15,
  maxCustomTimerPresets: 15,
  maxCustomNoteFolders: 25,
  maxActiveFinanceStreams: 20,
  maxStartupCalcs: 40,
  maxSavedCalculations: 50,
  maxActiveCapsules: 15,
  maxTrips: 10,
  dailyAiRequests: 100,
  timeEarnBonusPct: 35,
  adFree: true
};

export const AI_PRO_LIMITS: PlanQuota = {
  maxCustomChallenges: 9999,
  maxCustomCategoriesPerModule: 9999,
  maxCustomDayTemplates: 9999,
  maxCustomTimerPresets: 9999,
  maxCustomNoteFolders: 9999,
  maxActiveFinanceStreams: 9999,
  maxStartupCalcs: 40,
  maxSavedCalculations: 9999,
  maxActiveCapsules: 9999,
  maxTrips: 9999,
  dailyAiRequests: -1,
  timeEarnBonusPct: 100, // 2x XP & $TIME
  adFree: true
};

export function getPlanLimits(plan: PlanTierId = 'free'): PlanQuota {
  if (plan === 'free') return FREE_LIMITS;
  if (plan === 'plus') return PLUS_LIMITS;
  if (plan === 'ai_lite') return AI_LITE_LIMITS;
  return AI_PRO_LIMITS;
}
