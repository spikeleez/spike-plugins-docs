/**
 * Icons of the site: Phosphor (https://phosphoricons.com), one stroke weight everywhere.
 * Astro components use `core/Icon.astro` with these names. React islands import the icon they need from
 * `@phosphor-icons/react/dist/ssr/<Name>`, one file per icon, so only what is used is shipped.
 */
import { ArrowRightIcon } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import { ArrowUpRightIcon } from '@phosphor-icons/react/dist/ssr/ArrowUpRight';
import { CaretDownIcon } from '@phosphor-icons/react/dist/ssr/CaretDown';
import { CaretUpDownIcon } from '@phosphor-icons/react/dist/ssr/CaretUpDown';
import { ChatCircleIcon } from '@phosphor-icons/react/dist/ssr/ChatCircle';
import { CheckIcon } from '@phosphor-icons/react/dist/ssr/Check';
import { CopyIcon } from '@phosphor-icons/react/dist/ssr/Copy';
import { CubeIcon } from '@phosphor-icons/react/dist/ssr/Cube';
import { DiscordLogoIcon } from '@phosphor-icons/react/dist/ssr/DiscordLogo';
import { FlagIcon } from '@phosphor-icons/react/dist/ssr/Flag';
import { InfoIcon } from '@phosphor-icons/react/dist/ssr/Info';
import { LightbulbIcon } from '@phosphor-icons/react/dist/ssr/Lightbulb';
import { ListIcon } from '@phosphor-icons/react/dist/ssr/List';
import { MagnifyingGlassIcon } from '@phosphor-icons/react/dist/ssr/MagnifyingGlass';
import { MoonIcon } from '@phosphor-icons/react/dist/ssr/Moon';
import { PencilSimpleIcon } from '@phosphor-icons/react/dist/ssr/PencilSimple';
import { SunIcon } from '@phosphor-icons/react/dist/ssr/Sun';
import { WarningIcon } from '@phosphor-icons/react/dist/ssr/Warning';
import { WarningOctagonIcon } from '@phosphor-icons/react/dist/ssr/WarningOctagon';
import { XIcon } from '@phosphor-icons/react/dist/ssr/X';

export const icons = {
  arrow: ArrowRightIcon,
  external: ArrowUpRightIcon,
  chevron: CaretDownIcon,
  chevrons: CaretUpDownIcon,
  help: ChatCircleIcon,
  check: CheckIcon,
  copy: CopyIcon,
  engine: CubeIcon,
  discord: DiscordLogoIcon,
  flag: FlagIcon,
  note: InfoIcon,
  tip: LightbulbIcon,
  menu: ListIcon,
  search: MagnifyingGlassIcon,
  moon: MoonIcon,
  edit: PencilSimpleIcon,
  sun: SunIcon,
  warning: WarningIcon,
  danger: WarningOctagonIcon,
  close: XIcon,
} as const;

export type IconName = keyof typeof icons;
