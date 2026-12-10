export interface WeeklyReviewEntry {
  weekKey: string;
  mainWin: string;
  nextWeekFocus: string;
  tasksDone: number;
  focusMin: number;
  avgEnergy: number;
  avgSleep: number;
  streakDays: number;
  completedAt: number;
}

const STORAGE_KEY = 'tc3_weekly_reviews_v1';

export function getCurrentWeekKey(): string {
  const now = new Date();
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function isSundayToday(): boolean {
  return new Date().getDay() === 0;
}

export function loadWeeklyReviews(): Record<string, WeeklyReviewEntry> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, WeeklyReviewEntry>) : {};
  } catch {
    return {};
  }
}

export function getCurrentWeekReview(): WeeklyReviewEntry | null {
  const all = loadWeeklyReviews();
  return all[getCurrentWeekKey()] ?? null;
}

export function saveWeeklyReview(entry: WeeklyReviewEntry): void {
  const all = loadWeeklyReviews();
  all[entry.weekKey] = entry;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 4
) {
  const words = text.trim().split(/\s+/);
  let line = '';
  let lineCount = 0;
  for (let n = 0; n < words.length; n++) {
    const testLine = line ? `${line} ${words[n]}` : words[n];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      ctx.fillText(line, x, y + lineCount * lineHeight);
      line = words[n];
      lineCount++;
      if (lineCount >= maxLines - 1) break;
    } else {
      line = testLine;
    }
  }
  if (line && lineCount < maxLines) {
    ctx.fillText(line, x, y + lineCount * lineHeight);
  }
}

export async function renderWeeklyShareCardBlob(data: {
  weekKey: string;
  tasksDone: number;
  focusHours: string;
  streakDays: number;
  avgEnergy: string;
  avgSleep: string;
  mainWin: string;
  nextWeekFocus: string;
}): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, 1080, 1920);
  bg.addColorStop(0, '#0d0618');
  bg.addColorStop(0.45, '#1d0d38');
  bg.addColorStop(1, '#090412');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // Ambient glow orbs
  const orb1 = ctx.createRadialGradient(220, 320, 20, 220, 320, 420);
  orb1.addColorStop(0, 'rgba(168, 85, 247, 0.42)');
  orb1.addColorStop(1, 'rgba(168, 85, 247, 0)');
  ctx.fillStyle = orb1;
  ctx.fillRect(0, 0, 1080, 900);

  const orb2 = ctx.createRadialGradient(860, 1520, 20, 860, 1520, 460);
  orb2.addColorStop(0, 'rgba(245, 158, 11, 0.28)');
  orb2.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = orb2;
  ctx.fillRect(200, 1000, 880, 920);

  // Header badge
  drawRoundedRect(ctx, 290, 150, 500, 74, 37);
  ctx.fillStyle = 'rgba(168, 85, 247, 0.22)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(192, 132, 252, 0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#e9d5ff';
  ctx.font = '800 30px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`TIME CAPITAL 3.0 • ${data.weekKey}`, 540, 198);

  // Main title
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 78px system-ui, -apple-system, sans-serif';
  ctx.fillText('ПІДСУМОК ТИЖНЯ', 540, 330);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.font = '600 34px system-ui, -apple-system, sans-serif';
  ctx.fillText('Мій прогрес за останні 7 днів', 540, 392);

  // 2x2 Stats Grid
  const stats = [
    { label: 'ВИКОНАНО ЗАДАЧ', value: String(data.tasksDone), accent: '#c084fc' },
    { label: 'СЕРІЯ ДНІВ', value: `🔥 ${data.streakDays}`, accent: '#fbbf24' },
    { label: 'ФОКУС ЗА ТИЖДЕНЬ', value: `${data.focusHours} год`, accent: '#38bdf8' },
    { label: 'ЕНЕРГІЯ • СОН', value: `${data.avgEnergy} • ${data.avgSleep}`, accent: '#34d399' }
  ];

  stats.forEach((st, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 90 + col * 465;
    const y = 470 + row * 265;
    drawRoundedRect(ctx, x, y, 435, 235, 42);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.font = '800 24px system-ui, -apple-system, sans-serif';
    ctx.fillText(st.label, x + 36, y + 70);

    ctx.fillStyle = st.accent;
    ctx.font = '900 58px system-ui, -apple-system, sans-serif';
    ctx.fillText(st.value, x + 36, y + 168);
  });

  // Main Win Card
  drawRoundedRect(ctx, 90, 1040, 900, 330, 44);
  ctx.fillStyle = 'rgba(168, 85, 247, 0.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(192, 132, 252, 0.4)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fde68a';
  ctx.font = '800 28px system-ui, -apple-system, sans-serif';
  ctx.fillText('🏆 ГОЛОВНА ПЕРЕМОГА ТИЖНЯ', 140, 1112);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 40px system-ui, -apple-system, sans-serif';
  wrapText(ctx, data.mainWin || 'Стабільний рух вперед щодня!', 140, 1185, 800, 54, 3);

  // Next Week Focus Card
  drawRoundedRect(ctx, 90, 1410, 900, 260, 44);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#a5b4fc';
  ctx.font = '800 26px system-ui, -apple-system, sans-serif';
  ctx.fillText('🎯 ФОКУС НА НАСТУПНИЙ ТИЖДЕНЬ', 140, 1478);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.font = '600 36px system-ui, -apple-system, sans-serif';
  wrapText(ctx, data.nextWeekFocus || 'Тримати ритм і берегти енергію.', 140, 1545, 800, 48, 2);

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.font = '700 28px system-ui, -apple-system, sans-serif';
  ctx.fillText('Керуй часом як капіталом • TIME CAPITAL 3.0', 540, 1815);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 0.95);
  });
}
