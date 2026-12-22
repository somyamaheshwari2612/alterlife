import { toRomanAct, type GameState, type RunSummary } from '../types/game';

export const LIVE_SITE_URL = 'https://alterlife-game.vercel.app/';
export const LIVE_SITE_LABEL = 'alterlife-game.vercel.app';

const VERDICTS: Record<string, string> = {
  'burnout-machine':
    'You hit the goal and barely survived the night. Mend your ways before they bend and break your back.',
  'relentless-builder':
    'You got things moving while everyone else was still overthinking. Just remember to breathe once in a while.',
  'boundary-setter':
    'You protected your peace and still handled business. Rare combo, keep it going.',
  'perfectionist-trap':
    'Polishing the same detail felt safe, though waiting kept the real win further away.',
  'unexpected-comeback':
    'You hit the wall mid-run, adjusted fast, and walked out standing taller than you started.',
  'strategic-survivor':
    'No extremes, no meltdown. You read the room, traded smart, and finished with lessons intact.',
};

export function getRealityCheckVerdict(endingId: string): string {
  return (
    VERDICTS[endingId] ??
    'Every small choice leaves a trail. Pick your next move on purpose.'
  );
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function renderRealityCheckCanvas(
  gameState: GameState,
  summary: RunSummary,
): Promise<HTMLCanvasElement | null> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed cleanly with system serif/mono fallback
    }
  }

  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Background: warm obsidian
  ctx.fillStyle = '#090708';
  ctx.fillRect(0, 0, width, height);

  // Subtle radial crimson ember glow
  const glow = ctx.createRadialGradient(
    width / 2,
    height * 0.42,
    40,
    width / 2,
    height * 0.42,
    540,
  );
  glow.addColorStop(0, 'rgba(62, 12, 18, 0.72)');
  glow.addColorStop(0.55, 'rgba(26, 8, 10, 0.25)');
  glow.addColorStop(1, 'rgba(9, 7, 8, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Faint gothic arch silhouette behind headline
  ctx.save();
  ctx.strokeStyle = 'rgba(140, 106, 50, 0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(width / 2, 175);
  ctx.lineTo(width / 2 + 270, 340);
  ctx.lineTo(width / 2 + 310, 500);
  ctx.lineTo(width / 2 + 310, 1140);
  ctx.lineTo(width / 2 - 310, 1140);
  ctx.lineTo(width / 2 - 310, 500);
  ctx.lineTo(width / 2 - 270, 340);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  // Outer antique-gold border
  const pad = 48;
  ctx.strokeStyle = '#8C6A32';
  ctx.lineWidth = 3;
  ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);

  // Inner fine border
  ctx.strokeStyle = 'rgba(140, 106, 50, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad + 14, pad + 14, width - (pad + 14) * 2, height - (pad + 14) * 2);

  // Corner L-brackets in molten gold
  const bLen = 36;
  ctx.strokeStyle = '#D4AF5A';
  ctx.lineWidth = 4;
  const corners: Array<[number, number, number, number]> = [
    [pad, pad, 1, 1],
    [width - pad, pad, -1, 1],
    [pad, height - pad, 1, -1],
    [width - pad, height - pad, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * bLen);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * bLen, cy);
    ctx.stroke();
  }

  ctx.textAlign = 'center';

  // Header brand
  ctx.fillStyle = '#D4AF5A';
  ctx.font = '700 44px "Cinzel Decorative", Georgia, serif';
  ctx.fillText('ALTER LIFE', width / 2, 160);

  // Act tag
  ctx.fillStyle = '#B5AA9A';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText(
    `REALITY CHECK · ACT ${toRomanAct(gameState.actNumber)}`,
    width / 2,
    212,
  );

  // Thin gold divider with diamond
  ctx.strokeStyle = '#8C6A32';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 190, 250);
  ctx.lineTo(width / 2 - 18, 250);
  ctx.moveTo(width / 2 + 18, 250);
  ctx.lineTo(width / 2 + 190, 250);
  ctx.stroke();
  ctx.fillStyle = '#D4AF5A';
  ctx.beginPath();
  ctx.moveTo(width / 2, 240);
  ctx.lineTo(width / 2 + 10, 250);
  ctx.lineTo(width / 2, 260);
  ctx.lineTo(width / 2 - 10, 250);
  ctx.closePath();
  ctx.fill();

  // Scenario title
  ctx.fillStyle = '#D6CBB8';
  ctx.font = 'italic 30px "Lora", Georgia, serif';
  const scenarioLines = wrapLines(ctx, gameState.scenario.title, 760);
  let y = 340;
  for (const line of scenarioLines.slice(0, 2)) {
    ctx.fillText(line, width / 2, y);
    y += 42;
  }

  // Ending archetype
  const archetypeColor =
    summary.ending.tone === 'crimson'
      ? '#C92A35'
      : summary.ending.tone === 'teal'
        ? '#7BA080'
        : '#D4AF5A';
  ctx.fillStyle = archetypeColor;
  ctx.font = '700 62px "Cinzel Decorative", Georgia, serif';
  const archLines = wrapLines(ctx, summary.ending.title, 820);
  y = Math.max(y + 92, 470);
  for (const line of archLines) {
    ctx.fillText(line, width / 2, y);
    y += 74;
  }

  // 3-stat strip
  const boxY = Math.max(y + 28, 635);
  const boxW = 240;
  const boxH = 128;
  const gap = 36;
  const startX = width / 2 - (boxW * 3 + gap * 2) / 2;

  const stats = [
    { label: 'TIME', value: summary.finalResources.time, color: '#D4AF5A' },
    { label: 'ENERGY', value: summary.finalResources.energy, color: '#C29B48' },
    {
      label: 'STABILITY',
      value: summary.finalResources.stability,
      color: summary.finalResources.stability <= 35 ? '#C92A35' : '#5E7A62',
    },
  ];

  stats.forEach((stat, idx) => {
    const x = startX + idx * (boxW + gap);
    ctx.fillStyle = '#130F10';
    ctx.fillRect(x, boxY, boxW, boxH);
    ctx.strokeStyle = '#6E5528';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, boxY, boxW, boxH);

    ctx.fillStyle = '#9B9286';
    ctx.font = '500 20px "JetBrains Mono", monospace';
    ctx.fillText(stat.label, x + boxW / 2, boxY + 42);

    ctx.fillStyle = stat.color;
    ctx.font = '600 46px "JetBrains Mono", monospace';
    ctx.fillText(String(stat.value), x + boxW / 2, boxY + 96);
  });

  // 1-line punchy verdict
  const verdict = getRealityCheckVerdict(summary.ending.id);
  ctx.fillStyle = '#E6DCC8';
  ctx.font = '400 32px "Lora", Georgia, serif';
  const verdictLines = wrapLines(ctx, `"${verdict}"`, 780);
  let vy = boxY + boxH + 104;
  for (const line of verdictLines.slice(0, 3)) {
    ctx.fillText(line, width / 2, vy);
    vy += 46;
  }

  // Emotional shift line
  const shiftY = Math.max(vy + 64, 1065);
  ctx.fillStyle = '#9B9286';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('EMOTIONAL SHIFT', width / 2, shiftY);

  ctx.fillStyle = '#D4AF5A';
  ctx.font = 'italic 28px "Lora", Georgia, serif';
  ctx.fillText(
    `${summary.emotionalJourney.start}  →  ${summary.emotionalJourney.finish.label}`,
    width / 2,
    shiftY + 44,
  );

  // Footer
  ctx.strokeStyle = 'rgba(140, 106, 50, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(140, 1185);
  ctx.lineTo(width - 140, 1185);
  ctx.stroke();

  ctx.fillStyle = '#E6DCC8';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText(LIVE_SITE_LABEL, width / 2, 1236);

  ctx.fillStyle = '#9B9286';
  ctx.font = 'italic 22px "Lora", Georgia, serif';
  ctx.fillText('Play your own scenario', width / 2, 1274);

  return canvas;
}

function triggerCanvasDownload(canvas: HTMLCanvasElement): void {
  const link = document.createElement('a');
  link.download = 'alter-life-result.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export async function downloadRealityCheckCard(
  gameState: GameState,
  summary: RunSummary,
): Promise<void> {
  const canvas = await renderRealityCheckCanvas(gameState, summary);
  if (!canvas) return;
  triggerCanvasDownload(canvas);
}

export function buildShareText(
  gameState: GameState,
  summary: RunSummary,
): string {
  const verdict = getRealityCheckVerdict(summary.ending.id);
  return [
    `ALTER LIFE Reality Check (${gameState.scenario.title})`,
    `Ending: ${summary.ending.title}`,
    `TIME ${summary.finalResources.time} · ENERGY ${summary.finalResources.energy} · STABILITY ${summary.finalResources.stability}`,
    verdict,
    `Try your own scenario: ${LIVE_SITE_URL}`,
  ].join('\n');
}

async function copyTextSafe(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  }
}

export async function shareRealityCheckCard(
  gameState: GameState,
  summary: RunSummary,
): Promise<'shared' | 'fallback'> {
  const canvas = await renderRealityCheckCanvas(gameState, summary);
  const shareCaption = buildShareText(gameState, summary);

  if (canvas) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png'),
    );
    if (blob) {
      const file = new File([blob], 'alter-life-result.png', {
        type: 'image/png',
      });
      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] }) &&
        typeof navigator.share === 'function'
      ) {
        try {
          await navigator.share({
            files: [file],
            title: 'My ALTER LIFE Reality Check',
            text: shareCaption,
            url: LIVE_SITE_URL,
          });
          return 'shared';
        } catch (err) {
          // User canceled share sheet or share failed; fall back cleanly
          if (err instanceof Error && err.name === 'AbortError') {
            return 'shared';
          }
        }
      }
    }
    triggerCanvasDownload(canvas);
  }

  await copyTextSafe(shareCaption);
  return 'fallback';
}
