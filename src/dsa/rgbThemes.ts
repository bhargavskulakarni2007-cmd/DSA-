import { RgbThemeId } from './types';

export interface RgbThemeConfig {
  id: RgbThemeId;
  label: string;
  rgbCode: string;
  swatchClass: string;
  pageBgClass: string;
  headerBgClass: string;
  studentCardClass: string;
  teacherCardClass: string;
  inputBgClass: string;
  accentPillClass: string;
}

export const RGB_THEMES: Record<RgbThemeId, RgbThemeConfig> = {
  'rgb-classic': {
    id: 'rgb-classic',
    label: 'RGB Balanced',
    rgbCode: 'rgb(228, 233, 242)',
    swatchClass:
      'bg-gradient-to-br from-[rgb(220,38,38)] via-[rgb(22,163,74)] to-[rgb(37,99,235)]',
    pageBgClass: 'bg-[rgb(228,233,242)]',
    headerBgClass: 'bg-[rgb(240,244,250)]/95',
    studentCardClass: 'bg-[rgb(235,241,252)] border-[rgb(179,198,228)]',
    teacherCardClass: 'bg-[rgb(232,244,238)] border-[rgb(167,209,185)]',
    inputBgClass: 'bg-[rgb(222,231,245)] border-[rgb(168,187,216)]',
    accentPillClass: 'bg-[rgb(37,99,235)]',
  },
  red: {
    id: 'red',
    label: 'Red RGB',
    rgbCode: 'rgb(245, 224, 228)',
    swatchClass: 'bg-[rgb(220,38,38)]',
    pageBgClass: 'bg-[rgb(245,224,228)]',
    headerBgClass: 'bg-[rgb(250,236,239)]/95',
    studentCardClass: 'bg-[rgb(251,238,240)] border-[rgb(228,181,189)]',
    teacherCardClass: 'bg-[rgb(242,220,225)] border-[rgb(216,166,176)]',
    inputBgClass: 'bg-[rgb(240,215,220)] border-[rgb(219,171,180)]',
    accentPillClass: 'bg-[rgb(220,38,38)]',
  },
  green: {
    id: 'green',
    label: 'Green RGB',
    rgbCode: 'rgb(219, 240, 229)',
    swatchClass: 'bg-[rgb(22,163,74)]',
    pageBgClass: 'bg-[rgb(219,240,229)]',
    headerBgClass: 'bg-[rgb(234,247,240)]/95',
    studentCardClass: 'bg-[rgb(233,248,240)] border-[rgb(167,212,188)]',
    teacherCardClass: 'bg-[rgb(216,237,226)] border-[rgb(152,199,174)]',
    inputBgClass: 'bg-[rgb(211,234,222)] border-[rgb(156,204,179)]',
    accentPillClass: 'bg-[rgb(22,163,74)]',
  },
  blue: {
    id: 'blue',
    label: 'Blue RGB',
    rgbCode: 'rgb(220, 231, 245)',
    swatchClass: 'bg-[rgb(37,99,235)]',
    pageBgClass: 'bg-[rgb(220,231,245)]',
    headerBgClass: 'bg-[rgb(235,241,250)]/95',
    studentCardClass: 'bg-[rgb(234,241,252)] border-[rgb(179,198,225)]',
    teacherCardClass: 'bg-[rgb(219,231,246)] border-[rgb(163,185,216)]',
    inputBgClass: 'bg-[rgb(214,226,242)] border-[rgb(172,192,219)]',
    accentPillClass: 'bg-[rgb(37,99,235)]',
  },
};

export const RGB_THEME_LIST: RgbThemeConfig[] = [
  RGB_THEMES['rgb-classic'],
  RGB_THEMES.red,
  RGB_THEMES.green,
  RGB_THEMES.blue,
];
