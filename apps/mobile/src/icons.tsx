/** Official Lucide v0.469.0 open-source SVG icons (MIT license), rendered crisp at 96x96 with native tintColor. */
import { Image, type ImageSourcePropType } from 'react-native';
import { colour } from './theme';

type IconProps = { size?: number; color?: string; stroke?: number; filled?: boolean };

const SRC = {
  house: require('../assets/icons/house.png'),
  folder: require('../assets/icons/folder.png'),
  folderOpen: require('../assets/icons/folder-open.png'),
  bell: require('../assets/icons/bell.png'),
  sliders: require('../assets/icons/sliders-horizontal.png'),
  plus: require('../assets/icons/plus.png'),
  x: require('../assets/icons/x.png'),
  chevronRight: require('../assets/icons/chevron-right.png'),
  chevronLeft: require('../assets/icons/chevron-left.png'),
  chevronDown: require('../assets/icons/chevron-down.png'),
  check: require('../assets/icons/check.png'),
  circleCheck: require('../assets/icons/circle-check.png'),
  search: require('../assets/icons/search.png'),
  lock: require('../assets/icons/lock.png'),
  shield: require('../assets/icons/shield-check.png'),
  globe: require('../assets/icons/globe.png'),
  volume: require('../assets/icons/volume-2.png'),
  cloud: require('../assets/icons/cloud.png'),
  trash: require('../assets/icons/trash-2.png'),
  alert: require('../assets/icons/circle-alert.png'),
  clock: require('../assets/icons/clock.png'),
  refresh: require('../assets/icons/refresh-cw.png'),
  fileText: require('../assets/icons/file-text.png'),
  filePlus: require('../assets/icons/file-plus.png'),
  fileSpreadsheet: require('../assets/icons/file-spreadsheet.png'),
  camera: require('../assets/icons/camera.png'),
  image: require('../assets/icons/image.png'),
  compare: require('../assets/icons/git-compare.png'),
  type: require('../assets/icons/type.png'),
  pin: require('../assets/icons/pin.png'),
  wrench: require('../assets/icons/wrench.png'),
  bookOpen: require('../assets/icons/book-open.png'),
  eyeOff: require('../assets/icons/eye-off.png'),
  arrowRight: require('../assets/icons/arrow-right.png'),
  inbox: require('../assets/icons/inbox.png'),
  scan: require('../assets/icons/scan.png'),
  notebookPen: require('../assets/icons/notebook-pen.png'),
  bookmark: require('../assets/icons/bookmark.png'),
  layers: require('../assets/icons/layers.png'),
  info: require('../assets/icons/info.png'),
  key: require('../assets/icons/key-round.png'),
  arrowUpRight: require('../assets/icons/arrow-up-right.png'),
  mail: require('../assets/icons/mail.png'),
  phone: require('../assets/icons/phone.png'),
  messageCircle: require('../assets/icons/message-circle.png'),
  messageSquare: require('../assets/icons/message-square.png'),
  share: require('../assets/icons/share-2.png'),
  calendar: require('../assets/icons/calendar.png'),
  calendarPlus: require('../assets/icons/calendar-plus.png'),
  send: require('../assets/icons/send.png'),
  bellRing: require('../assets/icons/bell-ring.png'),
} as const satisfies Record<string, ImageSourcePropType>;

function Glyph({ source, size = 20, color = colour.soft }: { source: ImageSourcePropType; size?: number; color?: string }) {
  return (
    <Image
      source={source}
      resizeMode="contain"
      accessibilityIgnoresInvertColors
      style={{ width: size, height: size, tintColor: color }}
    />
  );
}

export const HomeIcon = ({ size = 22, color = colour.soft }: IconProps) => <Glyph source={SRC.house} size={size} color={color} />;
export const CasesIcon = ({ size = 22, color = colour.soft, filled }: IconProps) => <Glyph source={filled ? SRC.folderOpen : SRC.folder} size={size} color={color} />;
export const UpdatesIcon = ({ size = 22, color = colour.soft }: IconProps) => <Glyph source={SRC.bell} size={size} color={color} />;
export const BellIcon = UpdatesIcon;
export const SettingsIcon = ({ size = 22, color = colour.soft }: IconProps) => <Glyph source={SRC.sliders} size={size} color={color} />;
export const PlusIcon = ({ size = 18, color = colour.actionText }: IconProps) => <Glyph source={SRC.plus} size={size} color={color} />;
export const CloseIcon = ({ size = 16, color = colour.soft }: IconProps) => <Glyph source={SRC.x} size={size} color={color} />;
export const ChevronRight = ({ size = 16, color = colour.muted }: IconProps) => <Glyph source={SRC.chevronRight} size={size} color={color} />;
export const ChevronLeft = ({ size = 16, color = colour.action }: IconProps) => <Glyph source={SRC.chevronLeft} size={size} color={color} />;
export const ChevronDown = ({ size = 16, color = colour.muted }: IconProps) => <Glyph source={SRC.chevronDown} size={size} color={color} />;
export const CheckIcon = ({ size = 14, color = colour.action }: IconProps) => <Glyph source={SRC.check} size={size} color={color} />;
export const CircleCheckIcon = ({ size = 18, color = colour.goodText }: IconProps) => <Glyph source={SRC.circleCheck} size={size} color={color} />;
export const SearchIcon = ({ size = 18, color = colour.muted }: IconProps) => <Glyph source={SRC.search} size={size} color={color} />;
export const LockIcon = ({ size = 18, color = colour.action }: IconProps) => <Glyph source={SRC.lock} size={size} color={color} />;
export const ShieldIcon = ({ size = 18, color = colour.action }: IconProps) => <Glyph source={SRC.shield} size={size} color={color} />;
export const GlobeIcon = ({ size = 18, color = colour.sky }: IconProps) => <Glyph source={SRC.globe} size={size} color={color} />;
export const VolumeIcon = ({ size = 18, color = colour.indigo }: IconProps) => <Glyph source={SRC.volume} size={size} color={color} />;
export const CloudIcon = ({ size = 18, color = colour.attentionAccent }: IconProps) => <Glyph source={SRC.cloud} size={size} color={color} />;
export const TrashIcon = ({ size = 18, color = colour.error }: IconProps) => <Glyph source={SRC.trash} size={size} color={color} />;
export const AlertIcon = ({ size = 16, color = colour.attentionAccent }: IconProps) => <Glyph source={SRC.alert} size={size} color={color} />;
export const ClockIcon = ({ size = 16, color = colour.action }: IconProps) => <Glyph source={SRC.clock} size={size} color={color} />;
export const RefreshIcon = ({ size = 18, color = colour.action }: IconProps) => <Glyph source={SRC.refresh} size={size} color={color} />;
export const FileIcon = ({ size = 18, color = colour.action }: IconProps) => <Glyph source={SRC.fileText} size={size} color={color} />;
export const FilePlusIcon = ({ size = 20, color = colour.goodText }: IconProps) => <Glyph source={SRC.filePlus} size={size} color={color} />;
export const SpreadsheetIcon = ({ size = 18, color = colour.sky }: IconProps) => <Glyph source={SRC.fileSpreadsheet} size={size} color={color} />;
export const CameraIcon = ({ size = 20, color = colour.action }: IconProps) => <Glyph source={SRC.camera} size={size} color={color} />;
export const ImageIcon = ({ size = 18, color = colour.honeyInk }: IconProps) => <Glyph source={SRC.image} size={size} color={color} />;
export const CompareIcon = ({ size = 18, color = colour.attentionAccent }: IconProps) => <Glyph source={SRC.compare} size={size} color={color} />;
export const TypeIcon = ({ size = 18, color = colour.indigo }: IconProps) => <Glyph source={SRC.type} size={size} color={color} />;
export const PinIcon = ({ size = 14, color = colour.action }: IconProps) => <Glyph source={SRC.pin} size={size} color={color} />;
export const WrenchIcon = ({ size = 18, color = colour.slate }: IconProps) => <Glyph source={SRC.wrench} size={size} color={color} />;
export const BookOpenIcon = ({ size = 18, color = colour.action }: IconProps) => <Glyph source={SRC.bookOpen} size={size} color={color} />;
export const EyeOffIcon = ({ size = 18, color = colour.attentionAccent }: IconProps) => <Glyph source={SRC.eyeOff} size={size} color={color} />;
export const ArrowRightIcon = ({ size = 16, color = colour.action }: IconProps) => <Glyph source={SRC.arrowRight} size={size} color={color} />;
export const InboxIcon = ({ size = 22, color = colour.action }: IconProps) => <Glyph source={SRC.inbox} size={size} color={color} />;
export const ScanIcon = ({ size = 20, color = colour.action }: IconProps) => <Glyph source={SRC.scan} size={size} color={color} />;
export const NotebookPenIcon = ({ size = 20, color = colour.sky }: IconProps) => <Glyph source={SRC.notebookPen} size={size} color={color} />;
export const BookmarkIcon = ({ size = 18, color = colour.honeyInk }: IconProps) => <Glyph source={SRC.bookmark} size={size} color={color} />;
export const LayersIcon = ({ size = 18, color = colour.indigo }: IconProps) => <Glyph source={SRC.layers} size={size} color={color} />;
export const InfoIcon = ({ size = 18, color = colour.soft }: IconProps) => <Glyph source={SRC.info} size={size} color={color} />;
export const KeyIcon = ({ size = 18, color = colour.action }: IconProps) => <Glyph source={SRC.key} size={size} color={color} />;
export const ArrowUpRightIcon = ({ size = 16, color = colour.action }: IconProps) => <Glyph source={SRC.arrowUpRight} size={size} color={color} />;
export const MailIcon = ({ size = 20, color = colour.action }: IconProps) => <Glyph source={SRC.mail} size={size} color={color} />;
export const PhoneIcon = ({ size = 20, color = colour.action }: IconProps) => <Glyph source={SRC.phone} size={size} color={color} />;
export const MessageCircleIcon = ({ size = 20, color = colour.action }: IconProps) => <Glyph source={SRC.messageCircle} size={size} color={color} />;
export const MessageSquareIcon = ({ size = 20, color = colour.action }: IconProps) => <Glyph source={SRC.messageSquare} size={size} color={color} />;
export const ShareIcon = ({ size = 20, color = colour.action }: IconProps) => <Glyph source={SRC.share} size={size} color={color} />;
export const CalendarIcon = ({ size = 20, color = colour.action }: IconProps) => <Glyph source={SRC.calendar} size={size} color={color} />;
export const CalendarPlusIcon = ({ size = 20, color = colour.action }: IconProps) => <Glyph source={SRC.calendarPlus} size={size} color={color} />;
export const SendIcon = ({ size = 18, color = colour.action }: IconProps) => <Glyph source={SRC.send} size={size} color={color} />;
export const BellRingIcon = ({ size = 20, color = colour.action }: IconProps) => <Glyph source={SRC.bellRing} size={size} color={color} />;

/** Official warm cute UnfoldIt booklet mascot icon (matches launcher icon and splash screen). */
const LOGO = require('../assets/icon.png');
export function BrandMark({ size = 38 }: { size?: number; dark?: boolean }) {
  return (
    <Image
      source={LOGO}
      accessibilityIgnoresInvertColors
      style={{ width: size, height: size, borderRadius: size * 0.26 }}
    />
  );
}
