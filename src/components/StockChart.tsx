'use client';

import React, { useEffect, useRef } from 'react';
import { useTheme } from '@/components/ThemeProvider';
import type { InsiderTrade } from '@/lib/types/InsiderTrade';
import { chartTheme, chartFont } from '@/lib/chart-theme';
import {
  createChart,
  CrosshairMode,
  IChartApi,
  ISeriesApi,
  UTCTimestamp,
  LineSeries,
  createSeriesMarkers,
  type SeriesMarker,
  type ISeriesMarkersPluginApi,
  type Time,
  type MouseEventParams,
  type LineData,
} from 'lightweight-charts';

interface DataPoint {
  date: string;
  close: number;
}

interface StockChartProps {
  data: DataPoint[];
  trades?: InsiderTrade[];
}

const getTradeColor = (type: string, isLight: boolean) => {
  const c = chartTheme(isLight);
  switch (type) {
    case 'Förvärv':     return c.buy;
    case 'Avyttring':   return c.sell;
    case 'Teckning':    return c.info;
    case 'Tilldelning': return c.other;
    default:            return c.text;
  }
};

function toUtcTimestamp(dateStr: string): UTCTimestamp {
  const ms = new Date(dateStr).getTime();
  return Math.floor(ms / 1000) as UTCTimestamp;
}

export default function StockChart({ data, trades = [] }: StockChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const markersRef = useRef<ISeriesMarkersPluginApi<Time> | null>(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  themeRef.current = theme;

  // create chart once — read initial theme directly from DOM to avoid FOUC
  useEffect(() => {
    if (!containerRef.current) return;
    const isLight = document.documentElement.classList.contains('light');
    const c = chartTheme(isLight);

    const chart = createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height: containerRef.current.clientHeight || 300,
      layout: {
        background: { color: 'transparent' },
        textColor: c.text,
        fontFamily: chartFont(),
        fontSize: 12,
      },
      rightPriceScale: {
        borderVisible: false,
        textColor: c.scaleText,
      },
      leftPriceScale: { visible: false },
      timeScale: {
        borderVisible: false,
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 3,
        fixLeftEdge: false,
        fixRightEdge: false,
      },
      // Let the mouse wheel scroll the page; zoom and pan by dragging or pinching.
      handleScroll: { mouseWheel: false, pressedMouseMove: true, horzTouchDrag: true, vertTouchDrag: false },
      handleScale: { mouseWheel: false, pinch: true, axisPressedMouseMove: true },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: c.cross, width: 1, style: 0 },
        horzLine: { color: c.cross, width: 1, style: 0 },
      },
      grid: {
        vertLines: { visible: false },
        horzLines: { color: c.grid },
      },
    });
    chartRef.current = chart;

    const lineSeries = chart.addSeries(LineSeries, {
      color: c.line,
      lineWidth: 2,
    });
    seriesRef.current = lineSeries;

    // tooltip element — styles updated dynamically on theme change
    const tooltip = document.createElement('div');
    tooltip.style.cssText = `
      position: absolute;
      display: none;
      padding: 8px 12px;
      border-radius: 8px;
      font-size: 12px;
      font-family: ${chartFont()};
      background: ${c.tooltipBg};
      color: ${c.tooltipInk};
      border: ${c.tooltipBorder};
      box-shadow: ${c.tooltipShadow};
      pointer-events: none;
      z-index: 1000;
      white-space: nowrap;
      line-height: 1.6;
    `;
    containerRef.current.appendChild(tooltip);
    tooltipRef.current = tooltip;

    const onResize = () => {
      if (!containerRef.current || !chartRef.current) return;
      chartRef.current.resize(containerRef.current.clientWidth, containerRef.current.clientHeight || 300);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      markersRef.current = null;
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
      }
      if (tooltip && tooltip.parentElement) tooltip.parentElement.removeChild(tooltip);
    };
  }, []);

  // update chart colours when theme toggles
  useEffect(() => {
    const chart = chartRef.current;
    const line  = seriesRef.current;
    const tooltip = tooltipRef.current;
    if (!chart || !line) return;

    const c = chartTheme(theme === 'light');

    chart.applyOptions({
      layout: { textColor: c.text },
      rightPriceScale: { textColor: c.scaleText },
      crosshair: {
        vertLine: { color: c.cross },
        horzLine: { color: c.cross },
      },
      grid: {
        horzLines: { color: c.grid },
      },
    });

    line.applyOptions({ color: c.line });

    if (tooltip) {
      tooltip.style.background = c.tooltipBg;
      tooltip.style.color      = c.tooltipInk;
      tooltip.style.border     = c.tooltipBorder;
    }
  }, [theme]);

  // update data & markers
  useEffect(() => {
    const chart = chartRef.current;
    const line = seriesRef.current;
    const tooltip = tooltipRef.current;
    if (!chart || !line || !tooltip) return;

    // price data (daily)
    const uniqueDates = new Map<string, number>();

    data.forEach((d) => {
      if (d.date && d.close) {
        uniqueDates.set(d.date, Number(d.close));
      }
    });

    const priceData: LineData[] = Array.from(uniqueDates.entries())
      .map(([dateStr, close]) => ({
        time: toUtcTimestamp(dateStr),
        value: close,
      }))
      .sort((a, b) => (a.time as number) - (b.time as number));

    line.setData(priceData);

    // default visible range: 1 year
    requestAnimationFrame(() => {
      const last = priceData[priceData.length - 1];
      if (last) {
        const stockDays = 240 * 24 * 60 * 60;
        try {
          chart.timeScale().setVisibleRange({ from: ((last.time as number) - stockDays) as UTCTimestamp, to: last.time as UTCTimestamp });
        } catch {
          // ignore
        }
      }
    });

    // Group trades per day (seconds)
    const tradesByTime = new Map<number, InsiderTrade[]>();
    trades.forEach((t) => {
      const day = toUtcTimestamp(t.publishingDate.split('T')[0]) as number;
      const arr = tradesByTime.get(day) ?? [];
      arr.push(t);
      tradesByTime.set(day, arr);
    });

    // Build simple markers: one per day; circle shape; no text
    const markers: SeriesMarker<UTCTimestamp>[] = [];
    const tradeLookup = new Map<number, InsiderTrade[]>();

    tradesByTime.forEach((list, time) => {
      // marker uses the same series (no text)
      markers.push({
        time: time as UTCTimestamp,
        position: 'inBar',
        color: getTradeColor(list[0].transactionType, themeRef.current === 'light'),
        shape: 'circle',
        text: '',
      } as SeriesMarker<UTCTimestamp>);

      tradeLookup.set(time, list);
    });

    // attach markers to the main line series using createSeriesMarkers (v5)
    try {
      // One marker layer per chart; later runs (new data, theme change) just replace its markers.
      if (markersRef.current) markersRef.current.setMarkers(markers);
      else markersRef.current = createSeriesMarkers(line, markers);
    } catch {
      type S = ISeriesApi<'Line'> & { setMarkers?: (m: SeriesMarker<UTCTimestamp>[]) => void };
      (line as S).setMarkers?.(markers);
    }

    const makeRow = (text: string, color: string, extraStyle?: string) => {
      const div = document.createElement('div');
      div.style.cssText = `color:${color};${extraStyle ?? ''}`;
      div.textContent = text;
      return div;
    }

    // crosshair tooltip: show aggregated trades for hovered time (first 3 + +N)
    const handleMove = (param: MouseEventParams) => {
      if (!tooltip) return;
      if (!param.point) {
        tooltip.style.display = 'none';
        return;
      }

      const light = themeRef.current === 'light';
      const c = chartTheme(light);
      const textPrimary   = c.tooltipInk;
      const textSecondary = c.tooltipMuted;
      const textDim       = c.tooltipFaint;

      const time = param.time as UTCTimestamp;
      const tradesAtTime = tradeLookup.get(time) ?? [];

      if (tradesAtTime.length > 0) {
        const date = new Date((time as number) * 1000);
        tooltip.replaceChildren(
          makeRow(date.toLocaleDateString('sv-SE'), textPrimary, 'font-weight:600;margin-bottom:4px'),
          makeRow(`${tradesAtTime.length} transaktion(er)`, textSecondary),
          ...tradesAtTime.slice(0, 3).map((t) =>
            makeRow(
              `${t.transactionType} ${t.price ?? '--'} ${t.currency ?? 'SEK'}`,
              getTradeColor(t.transactionType, light),
              'margin-top:4px',
            )
          ),
          ...(tradesAtTime.length > 3
            ? [makeRow(`+${tradesAtTime.length - 3} till`, textDim, 'margin-top:4px')]
            : []),
        );
        tooltip.style.display = 'block';
        const x = param.point.x ?? 0;
        const y = param.point.y ?? 0;
        tooltip.style.left = `${x + 14}px`;
        tooltip.style.top = `${y - 28}px`;
        return;
      }

      // fallback: show price of line series under cursor
      const seriesDataForLine = param.seriesData?.get(line) as { value?: number } | undefined;
      const price = seriesDataForLine?.value;
      if (price === undefined) {
        tooltip.style.display = 'none';
        return;
      }

      const d = new Date((param.time as number) * 1000);
      tooltip.replaceChildren(
        makeRow(d.toLocaleDateString('sv-SE'), textSecondary, 'margin-bottom:2px'),
        makeRow(`${price.toLocaleString('sv-SE')} kr`, textPrimary),
      );
      tooltip.style.display = 'block';
      const x = param.point.x ?? 0;
      const y = param.point.y ?? 0;
      tooltip.style.left = `${x + 14}px`;
      tooltip.style.top = `${y - 28}px`;
    };

    const unsub: unknown = chart.subscribeCrosshairMove(handleMove);
    let cleanupUnsub: (() => void) | undefined;
    if (typeof unsub === 'function') cleanupUnsub = unsub as () => void;
    else if (unsub && typeof (unsub as { unsubscribe: unknown }).unsubscribe === 'function') {
      cleanupUnsub = () => ((unsub as { unsubscribe: () => void }).unsubscribe());
    }

    return () => {
      try {
        cleanupUnsub?.();
      } catch {}
    };
  }, [data, trades, theme]); // theme: redraw the markers in the new colours

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        minHeight: 240,
        position: 'relative',
      }}
    />
  );
}
