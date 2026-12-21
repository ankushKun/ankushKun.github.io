// The site's icons, every one by name, used as <Icon name="..." /> (src/components/ui/Icon.astro).
// Two kinds share the list:
//   pixel: the pixel art in ./pixel.ts, served from public/icons/ (`node scripts/icons.mjs` draws them),
//          for the landing page's links, socials, support and highlights.
//   line:  Hugeicons (@hugeicons/core-free-icons), drawn inline in the text color, for buttons and controls.
// A name is unique across both. Add a line icon below and a pixel icon in ./pixel.ts.
import {
  Add01Icon,
  Analytics01Icon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowReloadHorizontalIcon,
  ArrowRight01Icon,
  ArrowTurnBackwardIcon,
  ArrowUp01Icon,
  ArrowUpRight01Icon,
  BubbleChatAddIcon,
  Cancel01Icon,
  Copy01Icon,
  CopyCheckIcon,
  DashboardSquare01Icon,
  Delete02Icon,
  Download04Icon,
  EraserIcon,
  File02Icon,
  FullScreenIcon,
  Globe02Icon,
  HandIcon,
  HighlighterIcon,
  Home01Icon,
  Login03Icon,
  Logout01Icon,
  Mail01Icon,
  MinusSignIcon,
  Moon02Icon,
  MusicNote01Icon,
  NextIcon,
  PaintBoardIcon,
  PauseIcon,
  PencilEdit02Icon,
  Pin02Icon,
  PlayIcon,
  PowerIcon,
  PreviousIcon,
  PrinterIcon,
  QrCode01Icon,
  RedoIcon,
  RepeatIcon,
  RepeatOne01Icon,
  RssIcon,
  Search01Icon,
  ShuffleIcon,
  StopIcon,
  Sun03Icon,
  Tick02Icon,
  UndoIcon,
  UserGroupIcon,
  VolumeHighIcon,
  VolumeLowIcon,
  VolumeMute02Icon,
} from '@hugeicons/core-free-icons';
import { PIXEL, type PixelName } from './pixel';

export const LINE = {
  add: Add01Icon,
  analytics: Analytics01Icon,
  'arrow-down': ArrowDown01Icon,
  'arrow-left': ArrowLeft01Icon,
  'arrow-reload-horizontal': ArrowReloadHorizontalIcon,
  'arrow-right': ArrowRight01Icon,
  'arrow-turn-backward': ArrowTurnBackwardIcon,
  'arrow-up': ArrowUp01Icon,
  'arrow-up-right': ArrowUpRight01Icon,
  'bubble-chat-add': BubbleChatAddIcon,
  cancel: Cancel01Icon,
  copy: Copy01Icon,
  'copy-check': CopyCheckIcon,
  'dashboard-square': DashboardSquare01Icon,
  delete: Delete02Icon,
  download: Download04Icon,
  eraser: EraserIcon,
  file: File02Icon,
  'full-screen': FullScreenIcon,
  globe: Globe02Icon,
  hand: HandIcon,
  highlighter: HighlighterIcon,
  home: Home01Icon,
  login: Login03Icon,
  logout: Logout01Icon,
  mail: Mail01Icon,
  'minus-sign': MinusSignIcon,
  moon: Moon02Icon,
  'music-note': MusicNote01Icon,
  next: NextIcon,
  'paint-board': PaintBoardIcon,
  pause: PauseIcon,
  'pencil-edit': PencilEdit02Icon,
  pin: Pin02Icon,
  play: PlayIcon,
  power: PowerIcon,
  previous: PreviousIcon,
  printer: PrinterIcon,
  'qr-code': QrCode01Icon,
  redo: RedoIcon,
  repeat: RepeatIcon,
  'repeat-one': RepeatOne01Icon,
  rss: RssIcon,
  search: Search01Icon,
  shuffle: ShuffleIcon,
  stop: StopIcon,
  sun: Sun03Icon,
  tick: Tick02Icon,
  undo: UndoIcon,
  'user-group': UserGroupIcon,
  'volume-high': VolumeHighIcon,
  'volume-low': VolumeLowIcon,
  'volume-mute': VolumeMute02Icon,
};

export { PIXEL, type PixelName };
export type LineName = keyof typeof LINE;
export type IconName = PixelName | LineName;

for (const name of Object.keys(LINE)) if (name in PIXEL) throw new Error(`icons: "${name}" is both a pixel and a line icon`);

export const isPixel = (name: string): name is PixelName => name in PIXEL;

/** A pixel icon's file. */
export const pixelSrc = (name: PixelName) => `/icons/${name}.png`;

/** The pixel icon for a label from site data (a nav link, a platform), checked at build: an unknown one fails it. */
export function pixelFor(label: string): PixelName {
  const name = label.toLowerCase().replace(/\s+/g, '-');
  if (!isPixel(name)) throw new Error(`icons: no pixel icon "${name}" for "${label}" (add one in src/icons/pixel.ts)`);
  return name;
}
