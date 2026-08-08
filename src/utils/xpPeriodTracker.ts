/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export function getTodayDateStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getCurrentMonthStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function getCurrentWeekStr(): string {
  const d = new Date();
  const firstJan = new Date(d.getFullYear(), 0, 1);
  const dayOfYear = Math.floor((d.getTime() - firstJan.getTime()) / (1000 * 60 * 60 * 24));
  const weekNum = Math.ceil((dayOfYear + firstJan.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${weekNum}`;
}

export interface UserPeriodXP {
  dailyXP: number;
  weeklyXP: number;
  monthlyXP: number;
  allTimeXP: number;
}

export function getUserPeriodXP(totalXP: number): UserPeriodXP {
  if (typeof window === "undefined") {
    return { dailyXP: totalXP, weeklyXP: totalXP, monthlyXP: totalXP, allTimeXP: totalXP };
  }

  const todayStr = getTodayDateStr();
  const weekStr = getCurrentWeekStr();
  const monthStr = getCurrentMonthStr();

  const savedDailyDate = localStorage.getItem("user_xp_daily_date");
  const savedWeeklyStr = localStorage.getItem("user_xp_weekly_str");
  const savedMonthlyStr = localStorage.getItem("user_xp_monthly_str");

  let dailyXP = parseInt(localStorage.getItem("user_xp_daily_val") || "0", 10);
  let weeklyXP = parseInt(localStorage.getItem("user_xp_weekly_val") || "0", 10);
  let monthlyXP = parseInt(localStorage.getItem("user_xp_monthly_val") || "0", 10);

  // Reset daily if date changed
  if (savedDailyDate !== todayStr) {
    dailyXP = 0;
    localStorage.setItem("user_xp_daily_date", todayStr);
    localStorage.setItem("user_xp_daily_val", "0");
  }

  // Reset weekly if week changed
  if (savedWeeklyStr !== weekStr) {
    weeklyXP = 0;
    localStorage.setItem("user_xp_weekly_str", weekStr);
    localStorage.setItem("user_xp_weekly_val", "0");
  }

  // Reset monthly if month changed
  if (savedMonthlyStr !== monthStr) {
    monthlyXP = 0;
    localStorage.setItem("user_xp_monthly_str", monthStr);
    localStorage.setItem("user_xp_monthly_val", "0");
  }

  // Fallbacks for first session
  if (dailyXP === 0 && totalXP > 0 && !savedDailyDate) {
    dailyXP = totalXP;
    localStorage.setItem("user_xp_daily_date", todayStr);
    localStorage.setItem("user_xp_daily_val", String(dailyXP));
  }
  if (weeklyXP === 0 && totalXP > 0 && !savedWeeklyStr) {
    weeklyXP = totalXP;
    localStorage.setItem("user_xp_weekly_str", weekStr);
    localStorage.setItem("user_xp_weekly_val", String(weeklyXP));
  }
  if (monthlyXP === 0 && totalXP > 0 && !savedMonthlyStr) {
    monthlyXP = totalXP;
    localStorage.setItem("user_xp_monthly_str", monthStr);
    localStorage.setItem("user_xp_monthly_val", String(monthlyXP));
  }

  return {
    dailyXP: Math.min(dailyXP, totalXP),
    weeklyXP: Math.min(weeklyXP, totalXP),
    monthlyXP: Math.min(monthlyXP, totalXP),
    allTimeXP: totalXP,
  };
}

export function recordXPGain(amount: number, newTotalXP: number): UserPeriodXP {
  if (typeof window === "undefined" || amount <= 0) {
    return getUserPeriodXP(newTotalXP);
  }

  const todayStr = getTodayDateStr();
  const weekStr = getCurrentWeekStr();
  const monthStr = getCurrentMonthStr();

  const currentPeriod = getUserPeriodXP(Math.max(0, newTotalXP - amount));

  const updatedDaily = currentPeriod.dailyXP + amount;
  const updatedWeekly = currentPeriod.weeklyXP + amount;
  const updatedMonthly = currentPeriod.monthlyXP + amount;

  localStorage.setItem("user_xp_daily_date", todayStr);
  localStorage.setItem("user_xp_daily_val", String(updatedDaily));

  localStorage.setItem("user_xp_weekly_str", weekStr);
  localStorage.setItem("user_xp_weekly_val", String(updatedWeekly));

  localStorage.setItem("user_xp_monthly_str", monthStr);
  localStorage.setItem("user_xp_monthly_val", String(updatedMonthly));

  return {
    dailyXP: updatedDaily,
    weeklyXP: updatedWeekly,
    monthlyXP: updatedMonthly,
    allTimeXP: newTotalXP,
  };
}
