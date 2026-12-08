// Optional asset authoring command; not part of the website build or its dependencies.
// Uses the site's own icon, palette and wordmark. Run with ImageMagick installed.
import { execFileSync } from 'node:child_process';

execFileSync('magick', [
  '-size', '1200x630', 'xc:#f8f1e7',
  '(', 'public/icons/zecruai-icon-256.png', '-resize', '116x116', ')',
  '-geometry', '+76+68', '-composite',
  '-font', 'Segoe-UI', '-fill', '#27211d', '-pointsize', '42',
  '-annotate', '+218+142', 'ZecruAI',
  '-font', 'Segoe-UI-Semibold', '-pointsize', '72',
  '-annotate', '+76+294', 'Your AI team.',
  '-annotate', '+76+384', 'One free, local IDE.',
  '-font', 'Segoe-UI', '-pointsize', '28', '-fill', '#6b5141',
  '-annotate', '+80+474', 'Build apps, software, and games with your own provider access.',
  '-fill', '#a85f3d', '-draw', 'rectangle 80,526 1120,530',
  '-pointsize', '24', '-annotate', '+80+578', 'www.zecruai.com',
  '-strip', 'PNG24:public/og-zecruai.png',
], { stdio: 'inherit' });
