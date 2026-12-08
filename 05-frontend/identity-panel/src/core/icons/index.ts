/**
 * Solar Icons Mapping & Helper Utility
 * Maps common icon concepts to @solar-icons/react v2 (Line Duotone style)
 *
 * SOLAR ICONS V2 CONVENTION (MANDATORY):
 * - Import icons via path: @solar-icons/react/line-duotone/<kebab-case-icon-name>
 * - NEVER use barrel imports: from '@solar-icons/react'
 * - Each icon exports as: { CamelCaseName }Icon
 */

import * as React from 'react';

// Navigation & Layout icons
import { HomeIcon } from '@solar-icons/react/line-duotone/home';
import { UserIcon } from '@solar-icons/react/line-duotone/user';
import { UserIdIcon } from '@solar-icons/react/line-duotone/user-id';
import { SettingsIcon } from '@solar-icons/react/line-duotone/settings';
import { ShieldIcon } from '@solar-icons/react/line-duotone/shield';
import { ShieldCheckIcon } from '@solar-icons/react/line-duotone/shield-check';
import { ShieldUserIcon } from '@solar-icons/react/line-duotone/shield-user';
import { ShieldStarIcon } from '@solar-icons/react/line-duotone/shield-star';
import { ShieldKeyholeIcon } from '@solar-icons/react/line-duotone/shield-keyhole';
import { BellIcon } from '@solar-icons/react/line-duotone/bell';
import { LogoutIcon } from '@solar-icons/react/line-duotone/logout';
import { Logout2Icon } from '@solar-icons/react/line-duotone/logout-2';
import { HamburgerMenuIcon } from '@solar-icons/react/line-duotone/hamburger-menu';
import { CloseIcon } from '@solar-icons/react/line-duotone/close';
import { AltArrowDownIcon } from '@solar-icons/react/line-duotone/alt-arrow-down';
import { AltArrowRightIcon } from '@solar-icons/react/line-duotone/alt-arrow-right';
import { AltArrowLeftIcon } from '@solar-icons/react/line-duotone/alt-arrow-left';
import { AltArrowUpIcon } from '@solar-icons/react/line-duotone/alt-arrow-up';
import { GlobeIcon } from '@solar-icons/react/line-duotone/globe';
import { MoonIcon } from '@solar-icons/react/line-duotone/moon';
import { SunIcon } from '@solar-icons/react/line-duotone/sun';
import { MonitorIcon } from '@solar-icons/react/line-duotone/monitor';
import { LaptopIcon } from '@solar-icons/react/line-duotone/laptop';
import { TabletIcon } from '@solar-icons/react/line-duotone/tablet';
import { SmartphoneIcon } from '@solar-icons/react/line-duotone/smartphone';
import { Smartphone2Icon } from '@solar-icons/react/line-duotone/smartphone-2';
import { DevicesIcon } from '@solar-icons/react/line-duotone/devices';
import { LayersIcon } from '@solar-icons/react/line-duotone/layers';
import { KeyIcon } from '@solar-icons/react/line-duotone/key';
import { KeyMinimalisticIcon } from '@solar-icons/react/line-duotone/key-minimalistic';
import { LinkIcon } from '@solar-icons/react/line-duotone/link';
import { CardIcon } from '@solar-icons/react/line-duotone/card';
import { UserRoundedIcon } from '@solar-icons/react/line-duotone/user-rounded';

// Actions, Security & Status icons
import { RefreshIcon } from '@solar-icons/react/line-duotone/refresh';
import { RestartIcon } from '@solar-icons/react/line-duotone/restart';
import { DangerIcon } from '@solar-icons/react/line-duotone/danger';
import { DangerTriangleIcon } from '@solar-icons/react/line-duotone/danger-triangle';
import { DangerCircleIcon } from '@solar-icons/react/line-duotone/danger-circle';
import { CheckIcon } from '@solar-icons/react/line-duotone/check';
import { CopyIcon } from '@solar-icons/react/line-duotone/copy';
import { DownloadIcon } from '@solar-icons/react/line-duotone/download';
import { TrashBinMinimalisticIcon } from '@solar-icons/react/line-duotone/trash-bin-minimalistic';
import { CameraIcon } from '@solar-icons/react/line-duotone/camera';
import { MagnifierIcon as SearchIcon } from '@solar-icons/react/line-duotone/magnifier';
import { EyeIcon } from '@solar-icons/react/line-duotone/eye';
import { EyeClosedIcon } from '@solar-icons/react/line-duotone/eye-closed';
import { PenIcon } from '@solar-icons/react/line-duotone/pen';
import { AddIcon } from '@solar-icons/react/line-duotone/add';
import { ArrowLeftIcon } from '@solar-icons/react/line-duotone/arrow-left';
import { ArrowRightIcon } from '@solar-icons/react/line-duotone/arrow-right';
import { InfoCircleIcon } from '@solar-icons/react/line-duotone/info-circle';
import { HelpIcon } from '@solar-icons/react/line-duotone/help';
import { CheckCircleIcon } from '@solar-icons/react/line-duotone/check-circle';
import { CloseCircleIcon } from '@solar-icons/react/line-duotone/close-circle';
import { LetterIcon as MailIcon } from '@solar-icons/react/line-duotone/letter';
import { LockIcon } from '@solar-icons/react/line-duotone/lock';
import { LockKeyholeIcon } from '@solar-icons/react/line-duotone/lock-keyhole';
import { LockUnlockedIcon } from '@solar-icons/react/line-duotone/lock-unlocked';
import { QrCodeIcon } from '@solar-icons/react/line-duotone/qr-code';
import { FolderIcon } from '@solar-icons/react/line-duotone/folder';
import { FileTextIcon } from '@solar-icons/react/line-duotone/file-text';
import { BookmarkIcon } from '@solar-icons/react/line-duotone/bookmark';
import { StarIcon } from '@solar-icons/react/line-duotone/star';
import { HeartIcon } from '@solar-icons/react/line-duotone/heart';
import { ShareIcon } from '@solar-icons/react/line-duotone/share';
import { FilterIcon } from '@solar-icons/react/line-duotone/filter';
import { SortIcon } from '@solar-icons/react/line-duotone/sort';
import { LinkCircleIcon } from '@solar-icons/react/line-duotone/link-circle';
import { MenuDotsIcon as MoreHorizontalIcon } from '@solar-icons/react/line-duotone/menu-dots';
import { MinusIcon as MinusVerticalIcon } from '@solar-icons/react/line-duotone/minus';
import { CalendarIcon } from '@solar-icons/react/line-duotone/calendar';
import { MapPointIcon as MapPinIcon } from '@solar-icons/react/line-duotone/map-point';
import { DisketteIcon as SaveIcon } from '@solar-icons/react/line-duotone/diskette';
import { UserCheckIcon } from '@solar-icons/react/line-duotone/user-check';
import { CircleIcon } from '@solar-icons/react/line-duotone/circle';
import { PaletteIcon } from '@solar-icons/react/line-duotone/palette';
import { ClockCircleIcon as ClockIcon } from '@solar-icons/react/line-duotone/clock-circle';
import { HistoryIcon } from '@solar-icons/react/line-duotone/history';
import { HourglassIcon } from '@solar-icons/react/line-duotone/hourglass';
import { FingerprintIcon } from '@solar-icons/react/line-duotone/fingerprint';
import { Scanner2Icon } from '@solar-icons/react/line-duotone/scanner-2';
import { Pulse2Icon } from '@solar-icons/react/line-duotone/pulse-2';
import { Chart2Icon } from '@solar-icons/react/line-duotone/chart-2';
import { DatabaseIcon } from '@solar-icons/react/line-duotone/database';
import { Server2Icon } from '@solar-icons/react/line-duotone/server-2';
import { CloseIcon as XIcon } from '@solar-icons/react/line-duotone/close';
import { HamburgerMenuIcon as MenuIcon } from '@solar-icons/react/line-duotone/hamburger-menu';
import { EyeClosedIcon as EyeOffIcon } from '@solar-icons/react/line-duotone/eye-closed';

// Third-party brand marks (Solar Icons ships no brand logos)
import {
  GithubIcon,
  GoogleIcon,
  TwitterIcon,
  LinkedinIcon,
  ChromeIcon,
} from './brand';

export { useSolarConfig, defaultSolarConfig, type SolarConfig } from './solar-context';
export { SolarProvider } from './SolarProvider';

export {
  HomeIcon,
  UserIcon,
  UserIdIcon,
  SettingsIcon,
  ShieldIcon,
  ShieldCheckIcon,
  ShieldUserIcon,
  ShieldStarIcon,
  ShieldKeyholeIcon,
  BellIcon,
  LogoutIcon,
  Logout2Icon,
  HamburgerMenuIcon,
  CloseIcon,
  AltArrowDownIcon,
  AltArrowRightIcon,
  AltArrowLeftIcon,
  AltArrowUpIcon,
  GlobeIcon,
  MoonIcon,
  SunIcon,
  MonitorIcon,
  LaptopIcon,
  TabletIcon,
  SmartphoneIcon,
  Smartphone2Icon,
  DevicesIcon,
  LayersIcon,
  KeyIcon,
  KeyMinimalisticIcon,
  LinkIcon,
  CardIcon,
  UserRoundedIcon,
  RefreshIcon,
  RestartIcon,
  DangerIcon,
  DangerTriangleIcon,
  DangerCircleIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  TrashBinMinimalisticIcon,
  CameraIcon,
  SearchIcon,
  EyeIcon,
  EyeClosedIcon,
  PenIcon,
  AddIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  InfoCircleIcon,
  HelpIcon,
  CheckCircleIcon,
  CloseCircleIcon,
  MailIcon,
  LockIcon,
  LockKeyholeIcon,
  LockUnlockedIcon,
  QrCodeIcon,
  FolderIcon,
  FileTextIcon,
  BookmarkIcon,
  StarIcon,
  HeartIcon,
  ShareIcon,
  FilterIcon,
  SortIcon,
  LinkCircleIcon,
  MoreHorizontalIcon,
  MinusVerticalIcon,
  CalendarIcon,
  MapPinIcon,
  SaveIcon,
  UserCheckIcon,
  CircleIcon,
  PaletteIcon,
  ClockIcon,
  HistoryIcon,
  HourglassIcon,
  FingerprintIcon,
  Scanner2Icon,
  Pulse2Icon,
  Chart2Icon,
  DatabaseIcon,
  Server2Icon,
  XIcon,
  MenuIcon,
  EyeOffIcon,
  GithubIcon,
  GoogleIcon,
  TwitterIcon,
  LinkedinIcon,
  ChromeIcon,
};

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  weight?: string;
  color?: string;
  className?: string;
}

export const SolarIconMap = {
  home: HomeIcon,
  dashboard: HomeIcon,
  user: UserIcon,
  userId: UserIdIcon,
  settings: SettingsIcon,
  cog: SettingsIcon,
  shield: ShieldIcon,
  shieldCheck: ShieldCheckIcon,
  shieldUser: ShieldUserIcon,
  shieldStar: ShieldStarIcon,
  shieldKeyhole: ShieldKeyholeIcon,
  bell: BellIcon,
  logout: LogoutIcon,
  logout2: Logout2Icon,
  menu: HamburgerMenuIcon,
  close: CloseIcon,
  chevronDown: AltArrowDownIcon,
  chevronRight: AltArrowRightIcon,
  chevronLeft: AltArrowLeftIcon,
  chevronUp: AltArrowUpIcon,
  globe: GlobeIcon,
  moon: MoonIcon,
  sun: SunIcon,
  monitor: MonitorIcon,
  laptop: LaptopIcon,
  tablet: TabletIcon,
  smartphone: SmartphoneIcon,
  smartphone2: Smartphone2Icon,
  devices: DevicesIcon,
  layers: LayersIcon,
  key: KeyIcon,
  keyMinimalistic: KeyMinimalisticIcon,
  link: LinkIcon,
  card: CardIcon,
  users: UserRoundedIcon,
  panelLeft: HamburgerMenuIcon,
  chevron: AltArrowRightIcon,
  dot: AltArrowRightIcon,
  dots: MoreHorizontalIcon,
  minus: MinusVerticalIcon,
  plus: AddIcon,
  refresh: RefreshIcon,
  restart: RestartIcon,
  alertTriangle: DangerTriangleIcon,
  danger: DangerIcon,
  dangerCircle: DangerCircleIcon,
  check: CheckIcon,
  copy: CopyIcon,
  download: DownloadIcon,
  trash: TrashBinMinimalisticIcon,
  camera: CameraIcon,
  search: SearchIcon,
  eye: EyeIcon,
  eyeOff: EyeClosedIcon,
  edit: PenIcon,
  arrowLeft: ArrowLeftIcon,
  arrowRight: ArrowRightIcon,
  info: InfoCircleIcon,
  help: HelpIcon,
  checkCircle: CheckCircleIcon,
  closeCircle: CloseCircleIcon,
  mail: MailIcon,
  lock: LockIcon,
  lockKeyhole: LockKeyholeIcon,
  lockUnlocked: LockUnlockedIcon,
  qrcode: QrCodeIcon,
  folder: FolderIcon,
  file: FileTextIcon,
  bookmark: BookmarkIcon,
  star: StarIcon,
  heart: HeartIcon,
  share: ShareIcon,
  filter: FilterIcon,
  sort: SortIcon,
  externalLink: LinkCircleIcon,
  calendar: CalendarIcon,
  mapPin: MapPinIcon,
  save: SaveIcon,
  userCheck: UserCheckIcon,
  circle: CircleIcon,
  palette: PaletteIcon,
  clock: ClockIcon,
  history: HistoryIcon,
  hourglass: HourglassIcon,
  fingerprint: FingerprintIcon,
  scanner: Scanner2Icon,
  pulse: Pulse2Icon,
  chart: Chart2Icon,
  database: DatabaseIcon,
  server: Server2Icon,
  github: GithubIcon,
  google: GoogleIcon,
  twitter: TwitterIcon,
  linkedin: LinkedinIcon,
  chrome: ChromeIcon,
  x: XIcon,
  closeAlternative: XIcon,
};

export type SolarIconName = keyof typeof SolarIconMap;