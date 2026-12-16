// Chart colours. lightweight-charts draws on a canvas and cannot read CSS
// variables, so these mirror the tokens in globals.css. Keep the two in step.

export const chartTheme = (isLight: boolean) => ({
  line: isLight ? '#2455b5' : '#86a9e6',
  text: isLight ? '#555c67' : '#9aa1ab',
  scaleText: isLight ? '#858c97' : '#6c737e',
  cross: isLight ? 'rgba(21,24,29,0.25)' : 'rgba(205,213,226,0.25)',
  grid: isLight ? 'rgba(21,24,29,0.06)' : 'rgba(205,213,226,0.06)',
  tooltipBg: isLight ? '#ffffff' : '#1a1f26',
  tooltipInk: isLight ? '#15181d' : '#e7e9ec',
  tooltipMuted: isLight ? '#555c67' : '#9aa1ab',
  tooltipFaint: isLight ? '#858c97' : '#6c737e',
  tooltipBorder: isLight ? '1px solid rgba(21,24,29,0.12)' : '1px solid rgba(205,213,226,0.16)',
  tooltipShadow: '0 6px 20px rgba(0,0,0,0.16)',
  buy: isLight ? '#0f7a4f' : '#4dba89',
  sell: isLight ? '#b63b28' : '#e66b5b',
  info: isLight ? '#5a44b0' : '#a898ec',
  other: isLight ? '#858c97' : '#6c737e',
});

/** The page's text font. next/font renames the family, so read it from the body. */
export const chartFont = () =>
  typeof document === 'undefined'
    ? 'system-ui, sans-serif'
    : getComputedStyle(document.body).fontFamily;
