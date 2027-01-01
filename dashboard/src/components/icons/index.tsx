/** Artemis icon set: one soft family (Phosphor) behind the names the panel already uses. */
import { forwardRef } from 'react'
import {
  AppleLogoIcon as PAppleLogo,
  ArrowCircleUpIcon as PArrowCircleUp,
  ArrowClockwiseIcon as PArrowClockwise,
  ArrowCounterClockwiseIcon as PArrowCounterClockwise,
  ArrowLeftIcon as PArrowLeft,
  ArrowLineDownIcon as PArrowLineDown,
  ArrowLineRightIcon as PArrowLineRight,
  ArrowLineUpIcon as PArrowLineUp,
  ArrowRightIcon as PArrowRight,
  ArrowSquareOutIcon as PArrowSquareOut,
  ArrowsClockwiseIcon as PArrowsClockwise,
  ArrowsCounterClockwiseIcon as PArrowsCounterClockwise,
  ArrowsDownUpIcon as PArrowsDownUp,
  ArrowsInSimpleIcon as PArrowsInSimple,
  ArrowsMergeIcon as PArrowsMerge,
  ArrowsOutSimpleIcon as PArrowsOutSimple,
  BellIcon as PBell,
  BookOpenIcon as PBookOpen,
  BookmarkSimpleIcon as PBookmarkSimple,
  BracketsCurlyIcon as PBracketsCurly,
  BroadcastIcon as PBroadcast,
  CalendarIcon as PCalendar,
  CalendarBlankIcon as PCalendarBlank,
  CalendarDotsIcon as PCalendarDots,
  CalendarPlusIcon as PCalendarPlus,
  CaretDoubleLeftIcon as PCaretDoubleLeft,
  CaretDoubleRightIcon as PCaretDoubleRight,
  CaretDownIcon as PCaretDown,
  CaretLeftIcon as PCaretLeft,
  CaretRightIcon as PCaretRight,
  CaretUpIcon as PCaretUp,
  CaretUpDownIcon as PCaretUpDown,
  CatIcon as PCat,
  ChartBarIcon as PChartBar,
  ChartLineIcon as PChartLine,
  ChartLineUpIcon as PChartLineUp,
  ChartPieIcon as PChartPie,
  ChartPieSliceIcon as PChartPieSlice,
  ChatCenteredIcon as PChatCentered,
  CheckIcon as PCheck,
  CheckCircleIcon as PCheckCircle,
  CircleIcon as PCircle,
  CircleNotchIcon as PCircleNotch,
  ClipboardTextIcon as PClipboardText,
  ClockIcon as PClock,
  ClockClockwiseIcon as PClockClockwise,
  ClockCounterClockwiseIcon as PClockCounterClockwise,
  CloudArrowUpIcon as PCloudArrowUp,
  CodeIcon as PCode,
  ColumnsIcon as PColumns,
  CopyIcon as PCopy,
  CpuIcon as PCpu,
  CrownIcon as PCrown,
  DatabaseIcon as PDatabase,
  DeviceMobileIcon as PDeviceMobile,
  DiceFiveIcon as PDiceFive,
  DotsSixVerticalIcon as PDotsSixVertical,
  DotsThreeIcon as PDotsThree,
  DotsThreeOutlineIcon as PDotsThreeOutline,
  DotsThreeVerticalIcon as PDotsThreeVertical,
  DownloadSimpleIcon as PDownloadSimple,
  EyeIcon as PEye,
  EyeSlashIcon as PEyeSlash,
  FileCodeIcon as PFileCode,
  FileDashedIcon as PFileDashed,
  FileTextIcon as PFileText,
  FingerprintIcon as PFingerprint,
  FloppyDiskIcon as PFloppyDisk,
  FunnelIcon as PFunnel,
  GaugeIcon as PGauge,
  GearSixIcon as PGearSix,
  GitForkIcon as PGitFork,
  GithubLogoIcon as PGithubLogo,
  GlobeIcon as PGlobe,
  GlobeHemisphereWestIcon as PGlobeHemisphereWest,
  GlobeXIcon as PGlobeX,
  GridFourIcon as PGridFour,
  HardDrivesIcon as PHardDrives,
  HashIcon as PHash,
  HeartIcon as PHeart,
  HourglassMediumIcon as PHourglassMedium,
  IdentificationCardIcon as PIdentificationCard,
  InfinityIcon as PInfinity,
  InfoIcon as PInfo,
  KeyIcon as PKey,
  LaptopIcon as PLaptop,
  LayoutIcon as PLayout,
  LifebuoyIcon as PLifebuoy,
  LinkIcon as PLink,
  LinkBreakIcon as PLinkBreak,
  LinkSimpleIcon as PLinkSimple,
  ListIcon as PList,
  ListChecksIcon as PListChecks,
  ListNumbersIcon as PListNumbers,
  ListPlusIcon as PListPlus,
  LockIcon as PLock,
  LockKeyIcon as PLockKey,
  MagnifyingGlassIcon as PMagnifyingGlass,
  MagnifyingGlassMinusIcon as PMagnifyingGlassMinus,
  MapTrifoldIcon as PMapTrifold,
  MegaphoneIcon as PMegaphone,
  MemoryIcon as PMemory,
  MinusIcon as PMinus,
  MonitorIcon as PMonitor,
  MoonIcon as PMoon,
  NetworkIcon as PNetwork,
  NutIcon as PNut,
  PackageIcon as PPackage,
  PaletteIcon as PPalette,
  PaperPlaneTiltIcon as PPaperPlaneTilt,
  PathIcon as PPath,
  PauseIcon as PPause,
  PenIcon as PPen,
  PencilSimpleIcon as PPencilSimple,
  PlayIcon as PPlay,
  PlugIcon as PPlug,
  PlugsIcon as PPlugs,
  PlusIcon as PPlus,
  PowerIcon as PPower,
  ProhibitIcon as PProhibit,
  PulseIcon as PPulse,
  QrCodeIcon as PQrCode,
  QuestionIcon as PQuestion,
  RobotIcon as PRobot,
  RssIcon as PRss,
  RulerIcon as PRuler,
  ScalesIcon as PScales,
  ScanIcon as PScan,
  ScissorsIcon as PScissors,
  ScrollIcon as PScroll,
  ShareNetworkIcon as PShareNetwork,
  ShieldIcon as PShield,
  ShieldCheckIcon as PShieldCheck,
  ShuffleIcon as PShuffle,
  SigmaIcon as PSigma,
  SignInIcon as PSignIn,
  SignOutIcon as PSignOut,
  SlidersIcon as PSliders,
  SlidersHorizontalIcon as PSlidersHorizontal,
  SparkleIcon as PSparkle,
  SquaresFourIcon as PSquaresFour,
  StackIcon as PStack,
  StarIcon as PStar,
  SunIcon as PSun,
  SunHorizonIcon as PSunHorizon,
  SwatchesIcon as PSwatches,
  TagIcon as PTag,
  TargetIcon as PTarget,
  TelevisionIcon as PTelevision,
  TranslateIcon as PTranslate,
  TrashIcon as PTrash,
  TreeStructureIcon as PTreeStructure,
  TreeViewIcon as PTreeView,
  TrendDownIcon as PTrendDown,
  TrendUpIcon as PTrendUp,
  UploadSimpleIcon as PUploadSimple,
  UserIcon as PUser,
  UserCheckIcon as PUserCheck,
  UserCircleIcon as PUserCircle,
  UserCircleDashedIcon as PUserCircleDashed,
  UserCircleMinusIcon as PUserCircleMinus,
  UserFocusIcon as PUserFocus,
  UserGearIcon as PUserGear,
  UserMinusIcon as PUserMinus,
  UserPlusIcon as PUserPlus,
  UsersIcon as PUsers,
  WarningIcon as PWarning,
  WarningCircleIcon as PWarningCircle,
  WebhooksLogoIcon as PWebhooksLogo,
  WifiHighIcon as PWifiHigh,
  WifiMediumIcon as PWifiMedium,
  XIcon as PX,
  XCircleIcon as PXCircle,
  type Icon,
  type IconProps,
} from '@phosphor-icons/react'

export type LucideProps = IconProps & { strokeWidth?: number | string }
export type LucideIcon = ReturnType<typeof make>

function make(Glyph: Icon) {
  // strokeWidth belonged to the previous outline set; these glyphs are filled paths.
  return forwardRef<SVGSVGElement, LucideProps>(({ strokeWidth: _strokeWidth, size = 24, ...props }, ref) => (
    <Glyph ref={ref} size={size} aria-hidden={props['aria-label'] ? undefined : true} {...props} />
  ))
}

export const Activity = make(PPulse)
export const AlertCircle = make(PWarningCircle)
export const AlertTriangle = make(PWarning)
export const Apple = make(PAppleLogo)
export const AreaChart = make(PChartLine)
export const ArrowDownToLine = make(PArrowLineDown)
export const ArrowLeft = make(PArrowLeft)
export const ArrowRight = make(PArrowRight)
export const ArrowRightFromLine = make(PArrowLineRight)
export const ArrowUpDown = make(PArrowsDownUp)
export const ArrowUpFromLine = make(PArrowLineUp)
export const Ban = make(PProhibit)
export const BarChart3 = make(PChartBar)
export const Bell = make(PBell)
export const Bolt = make(PNut)
export const BookOpen = make(PBookOpen)
export const Bookmark = make(PBookmarkSimple)
export const Bot = make(PRobot)
export const Braces = make(PBracketsCurly)
export const Cable = make(PPlugs)
export const Calendar = make(PCalendarBlank)
export const CalendarClock = make(PCalendarDots)
export const CalendarDays = make(PCalendar)
export const CalendarPlus = make(PCalendarPlus)
export const Cat = make(PCat)
export const ChartNoAxesColumn = make(PChartBar)
export const ChartNoAxesCombined = make(PChartLineUp)
export const ChartPie = make(PChartPie)
export const Check = make(PCheck)
export const CheckCircle = make(PCheckCircle)
export const CheckCircle2 = make(PCheckCircle)
export const CheckIcon = make(PCheck)
export const ChevronDown = make(PCaretDown)
export const ChevronDownIcon = make(PCaretDown)
export const ChevronLeft = make(PCaretLeft)
export const ChevronLeftIcon = make(PCaretLeft)
export const ChevronRight = make(PCaretRight)
export const ChevronRightIcon = make(PCaretRight)
export const ChevronUp = make(PCaretUp)
export const ChevronsLeft = make(PCaretDoubleLeft)
export const ChevronsLeftRightEllipsis = make(PDotsThreeOutline)
export const ChevronsRight = make(PCaretDoubleRight)
export const ChevronsUpDown = make(PCaretUpDown)
export const Circle = make(PCircle)
export const CircleAlertIcon = make(PWarningCircle)
export const CircleCheck = make(PCheckCircle)
export const CircleFadingArrowUp = make(PArrowCircleUp)
export const CircleHelp = make(PQuestion)
export const CircleOff = make(PProhibit)
export const CircleX = make(PXCircle)
export const Clock = make(PClock)
export const Clock3 = make(PClockClockwise)
export const CloudCog = make(PCloudArrowUp)
export const Code = make(PCode)
export const Columns3 = make(PColumns)
export const Combine = make(PArrowsMerge)
export const Copy = make(PCopy)
export const Cpu = make(PCpu)
export const Crown = make(PCrown)
export const Database = make(PDatabase)
export const Dices = make(PDiceFive)
export const Download = make(PDownloadSimple)
export const Edit2 = make(PPencilSimple)
export const EllipsisVertical = make(PDotsThreeVertical)
export const ExternalLink = make(PArrowSquareOut)
export const Eye = make(PEye)
export const EyeOff = make(PEyeSlash)
export const FileCode2 = make(PFileCode)
export const FileJson2 = make(PFileCode)
export const FileQuestion = make(PFileDashed)
export const FileText = make(PFileText)
export const FileUser = make(PIdentificationCard)
export const Filter = make(PFunnel)
export const Fingerprint = make(PFingerprint)
export const FolderTree = make(PTreeStructure)
export const Gauge = make(PGauge)
export const Github = make(PGithubLogo)
export const GithubIcon = make(PGithubLogo)
export const Globe = make(PGlobe)
export const Globe2 = make(PGlobeHemisphereWest)
export const GlobeLock = make(PGlobeX)
export const GripVertical = make(PDotsSixVertical)
export const Group = make(PSquaresFour)
export const HardDrive = make(PHardDrives)
export const Hash = make(PHash)
export const Heart = make(PHeart)
export const HelpCircle = make(PQuestion)
export const History = make(PClockCounterClockwise)
export const IdCard = make(PIdentificationCard)
export const Infinity = make(PInfinity)
export const Info = make(PInfo)
export const Key = make(PKey)
export const KeyRound = make(PKey)
export const Languages = make(PTranslate)
export const LanguagesIcon = make(PTranslate)
export const Laptop = make(PLaptop)
export const Layers = make(PStack)
export const LayoutDashboardIcon = make(PSquaresFour)
export const LayoutGrid = make(PGridFour)
export const LayoutTemplate = make(PLayout)
export const LifeBuoy = make(PLifebuoy)
export const Link = make(PLink)
export const Link2 = make(PLinkSimple)
export const Link2Off = make(PLinkBreak)
export const List = make(PList)
export const ListOrdered = make(PListNumbers)
export const ListStart = make(PListPlus)
export const ListTodo = make(PListChecks)
export const ListTree = make(PTreeView)
export const Loader2 = make(PCircleNotch)
export const LoaderCircle = make(PCircleNotch)
export const LoaderCircleIcon = make(PCircleNotch)
export const Lock = make(PLock)
export const LockKeyhole = make(PLockKey)
export const LogIn = make(PSignIn)
export const LogInIcon = make(PSignIn)
export const LogOut = make(PSignOut)
export const Logs = make(PScroll)
export const Map = make(PMapTrifold)
export const Maximize2 = make(PArrowsOutSimple)
export const Megaphone = make(PMegaphone)
export const MemoryStick = make(PMemory)
export const MenuIcon = make(PList)
export const Merge = make(PArrowsMerge)
export const MessageSquare = make(PChatCentered)
export const Minimize2 = make(PArrowsInSimple)
export const Minus = make(PMinus)
export const Monitor = make(PMonitor)
export const Moon = make(PMoon)
export const MoreHorizontal = make(PDotsThree)
export const MoreVertical = make(PDotsThreeVertical)
export const Network = make(PNetwork)
export const Package = make(PPackage)
export const Palette = make(PPalette)
export const Pause = make(PPause)
export const Pen = make(PPen)
export const Pencil = make(PPencilSimple)
export const PieChart = make(PChartPieSlice)
export const Play = make(PPlay)
export const Plus = make(PPlus)
export const Power = make(PPower)
export const PowerOff = make(PPlug)
export const QrCode = make(PQrCode)
export const Radio = make(PBroadcast)
export const RefreshCcw = make(PArrowsCounterClockwise)
export const RefreshCw = make(PArrowsClockwise)
export const RotateCcw = make(PArrowCounterClockwise)
export const RotateCw = make(PArrowClockwise)
export const Route = make(PPath)
export const Rss = make(PRss)
export const RssIcon = make(PRss)
export const Ruler = make(PRuler)
export const Save = make(PFloppyDisk)
export const Scale = make(PScales)
export const ScanQrCode = make(PScan)
export const ScanSearch = make(PScan)
export const Scissors = make(PScissors)
export const Search = make(PMagnifyingGlass)
export const SearchIcon = make(PMagnifyingGlass)
export const SearchXIcon = make(PMagnifyingGlassMinus)
export const Send = make(PPaperPlaneTilt)
export const Server = make(PHardDrives)
export const ServerCog = make(PCpu)
export const Settings = make(PGearSix)
export const Settings2 = make(PSlidersHorizontal)
export const Share2 = make(PShareNetwork)
export const Share2Icon = make(PShareNetwork)
export const Shield = make(PShield)
export const ShieldCheck = make(PShieldCheck)
export const Shuffle = make(PShuffle)
export const Sigma = make(PSigma)
export const Sliders = make(PSliders)
export const SlidersHorizontal = make(PSlidersHorizontal)
export const Smartphone = make(PDeviceMobile)
export const Sparkles = make(PSparkle)
export const Star = make(PStar)
export const Sun = make(PSun)
export const SunMoon = make(PSunHorizon)
export const SwatchBook = make(PSwatches)
export const Tag = make(PTag)
export const Target = make(PTarget)
export const TimerOff = make(PHourglassMedium)
export const Trash2 = make(PTrash)
export const TrendingDown = make(PTrendDown)
export const TrendingUp = make(PTrendUp)
export const Tv = make(PTelevision)
export const Upload = make(PUploadSimple)
export const User = make(PUser)
export const UserCheck = make(PUserCheck)
export const UserCircle = make(PUserCircle)
export const UserCog = make(PUserGear)
export const UserKey = make(PUserGear)
export const UserLock = make(PUserCircleDashed)
export const UserMinus = make(PUserMinus)
export const UserPlus = make(PUserPlus)
export const UserRound = make(PUser)
export const UserRoundKey = make(PUserFocus)
export const UserRoundPlus = make(PUserPlus)
export const UserRoundX = make(PUserCircleMinus)
export const UserX = make(PUserMinus)
export const Users = make(PUsers)
export const UsersIcon = make(PUsers)
export const Waypoints = make(PGitFork)
export const Webhook = make(PWebhooksLogo)
export const Wifi = make(PWifiHigh)
export const WifiSync = make(PWifiMedium)
export const X = make(PX)
export const ClipboardPaste = make(PClipboardText)
export const CircleAlert = make(PWarningCircle)
