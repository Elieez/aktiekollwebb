// Chart colours. lightweight-charts draws on a canvas and cannot read CSS
// variables, so these mirror the tokens in globals.css. Keep the two in step.

export const chartTheme = (isLight: boolean) => ({
  line: isLight ? '#9a5d00' : '#f0b44c',
  text: isLight ? '#4f5b6d' : '#94a0b3',
  scaleText: isLight ? '#7d889a' : '#637087',
  cross: isLight ? 'rgba(17,26,40,0.25)' : 'rgba(148,170,205,0.25)',
  grid: isLight ? 'rgba(17,26,40,0.06)' : 'rgba(148,170,205,0.07)',
  tooltipBg: isLight ? '#ffffff' : '#1f2b40',
  tooltipInk: isLight ? '#111a28' : '#e6ebf2',
  tooltipMuted: isLight ? '#4f5b6d' : '#94a0b3',
  tooltipFaint: isLight ? '#7d889a' : '#637087',
  tooltipBorder: isLight ? '1px solid rgba(17,26,40,0.1)' : '1px solid rgba(148,170,205,0.18)',
  tooltipShadow: '0 8px 24px rgba(0,0,0,0.18)',
  buy: isLight ? '#0b8357' : '#3ccf91',
  sell: isLight ? '#c23a24' : '#ff7a63',
  info: isLight ? '#2f5fd0' : '#7fa8ff',
  other: isLight ? '#9a5d00' : '#f0b44c',
});

/** The page's text font. next/font renames the family, so read it from the body. */
export const chartFont = () =>
  typeof document === 'undefined'
    ? 'system-ui, sans-serif'
    : getComputedStyle(document.body).fontFamily;
