interface AndroidWidgetBridge {
  updateHomeWidget?: (
    streakDays: number,
    mainGoal: string,
    energyText: string,
    timeBalance: number
  ) => void;
}

export function syncAndroidHomeWidget(params: {
  streakDays: number;
  mainGoal: string;
  energy: number;
  timeBalance: number;
}): void {
  if (typeof window === 'undefined') return;
  const bridge = (window as unknown as { TimeCapitalBridge?: AndroidWidgetBridge }).TimeCapitalBridge;
  if (!bridge?.updateHomeWidget) return;
  try {
    const energyText = params.energy > 0 ? `${params.energy}/5` : '—';
    bridge.updateHomeWidget(
      params.streakDays,
      params.mainGoal || 'Задай головну ціль дня',
      energyText,
      params.timeBalance
    );
  } catch {
    // ignore on web
  }
}
