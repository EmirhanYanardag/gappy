"use strict";

/* ---------- Ambient floating Gappy heads ---------- */
const createFloatingHeads = () => {
  const layer = document.querySelector(".floating-heads");
  const layouts = [
    { left: 5, top: 10, size: 114, mobile: [6, 8, 84], duration: 11.4, delay: -2.1, x: 12, y: -18, rotation: -5 },
    { left: 22, top: 6, size: 165, mobile: [82, 14, 117], duration: 13.2, delay: -8.4, x: -16, y: 13, rotation: 6 },
    { left: 72, top: 8, size: 102, mobile: [12, 32, 66], duration: 9.8, delay: -4.7, x: 9, y: 16, rotation: 4 },
    { left: 91, top: 16, size: 198, mobile: [87, 43, 156], duration: 14.6, delay: -11.2, x: -18, y: -20, rotation: -7 },
    { left: 3, top: 34, size: 144, mobile: [4, 64, 102], duration: 12.1, delay: -6.5, x: 14, y: 19, rotation: 5 },
    { left: 94, top: 38, size: 90, mobile: [76, 70, 75], duration: 10.6, delay: -1.3, x: -10, y: 14, rotation: -4 },
    { left: 7, top: 62, size: 216, mobile: [18, 88, 138], duration: 15, delay: -9.8, x: 17, y: -22, rotation: 7 },
    { left: 87, top: 58, size: 126, mobile: [86, 92, 90], duration: 12.8, delay: -3.6, x: -13, y: 17, rotation: -6 },
    { left: 2, top: 82, size: 96, duration: 9.4, delay: -7.1, x: 11, y: -15, rotation: 4 },
    { left: 93, top: 78, size: 174, duration: 13.7, delay: -5.2, x: -16, y: 21, rotation: -5 },
    { left: 18, top: 88, size: 135, duration: 11.7, delay: -10.5, x: 15, y: 13, rotation: 6 },
    { left: 38, top: 91, size: 84, duration: 8.9, delay: -2.9, x: -9, y: -17, rotation: -3 },
    { left: 64, top: 86, size: 246, duration: 14.2, delay: -12.4, x: 18, y: 20, rotation: 5 },
    { left: 79, top: 94, size: 111, duration: 10.2, delay: -6.8, x: -12, y: -14, rotation: -4 }
  ];
  const fragment = document.createDocumentFragment();

  layouts.forEach((layout, index) => {
    const head = document.createElement("img");

    head.className = "floating-head";
    head.src = "assets/gappy-head.png";
    head.alt = "";
    head.decoding = "async";
    head.style.setProperty("--head-left", `${layout.left}%`);
    head.style.setProperty("--head-top", `${layout.top}%`);
    head.style.setProperty("--size", `${layout.size}px`);
    head.style.setProperty("--opacity", `${0.66 + (index % 5) * 0.045}`);
    head.style.setProperty("--blur", `${index === layouts.length - 1 ? 1 : 0}px`);
    head.style.setProperty("--duration", `${layout.duration}s`);
    head.style.setProperty("--delay", `${layout.delay}s`);
    head.style.setProperty("--rotation", `${layout.rotation}deg`);
    head.style.setProperty("--move-x", `${layout.x}px`);
    head.style.setProperty("--move-y", `${layout.y}px`);
    if (layout.mobile) {
      head.style.setProperty("--mobile-left", `${layout.mobile[0]}%`);
      head.style.setProperty("--mobile-top", `${layout.mobile[1]}%`);
      head.style.setProperty("--mobile-size", `${layout.mobile[2]}px`);
    } else {
      head.style.setProperty("--mobile-display", "none");
    }
    fragment.appendChild(head);
  });

  layer.appendChild(fragment);
};

/* ---------- Reveal animations ---------- */
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("visible");
    observer.unobserve(entry.target);
  });
}, { threshold: 0.12, rootMargin: "0px 0px -45px" });

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

/* ---------- Canonical token configuration ---------- */
const GAPPY_TOKEN_ADDRESS =
  "0x385354AC9Cc1bFC1776Df4E65a33ee2278631d8D";

const CONFIG = Object.freeze({
  tokenAddress: GAPPY_TOKEN_ADDRESS,
  chainSlug: "robinhood",
  quoteSymbol: "WETH",
  preferredDex: "uniswap",
  geckoNetworkId: "robinhood",
  historyAggregate: 15,
  historyLimit: 1000,
  refreshMs: 20000
});

/* ---------- Contract address copy + toast ---------- */
const contractButton = document.querySelector(".hero-ca");
const contractDisplay = contractButton.querySelector(".hero-ca-address");
const copyStatus = contractButton.querySelector(".hero-ca-copy");
const toast = document.querySelector(".toast");
let toastTimer;

const formatAddress = (address) => `${address.slice(0, 8)}...${address.slice(-6)}`;
contractDisplay.textContent = GAPPY_TOKEN_ADDRESS;
contractDisplay.dataset.short = formatAddress(GAPPY_TOKEN_ADDRESS);

const copyContractAddress = async () => {
  try {
    await navigator.clipboard.writeText(GAPPY_TOKEN_ADDRESS);
  } catch {
    const temporaryInput = document.createElement("textarea");
    temporaryInput.value = GAPPY_TOKEN_ADDRESS;
    temporaryInput.setAttribute("readonly", "");
    temporaryInput.style.position = "fixed";
    temporaryInput.style.opacity = "0";
    document.body.appendChild(temporaryInput);
    temporaryInput.select();
    document.execCommand("copy");
    temporaryInput.remove();
  }

  window.clearTimeout(toastTimer);
  toast.classList.add("show");
  toast.textContent = "Contract address copied!";
  copyStatus.textContent = "Copied";
  toastTimer = window.setTimeout(() => {
    toast.classList.remove("show");
    copyStatus.textContent = "Copy";
  }, 1500);
};

contractButton.addEventListener("click", copyContractAddress);

/* ---------- Dexscreener pair resolution, summary, and real chart ---------- */
const DEX_API_URL =
  `https://api.dexscreener.com/tokens/v1/${CONFIG.chainSlug}/${CONFIG.tokenAddress}`;
const marketSymbol = document.querySelector("#market-symbol");
const marketNetwork = document.querySelector("#market-network");
const lineChart = document.querySelector("#gappy-line-chart");
const chartSvg = document.querySelector("#gappy-line-chart-svg");
const chartGrid = chartSvg.querySelector(".chart-grid");
const chartArea = chartSvg.querySelector(".chart-area");
const chartLine = chartSvg.querySelector(".chart-line");
const chartAxisLabels = chartSvg.querySelector(".chart-axis-labels");
const chartCurrentPrice = chartSvg.querySelector(".chart-current-price");
const chartCrosshair = chartSvg.querySelector(".chart-crosshair");
const chartHitArea = chartSvg.querySelector(".chart-hit-area");
const chartTooltip = document.querySelector("#chart-tooltip");
const chartAccessibleSummary = document.querySelector("#chart-accessible-summary");
const chartWaiting = document.querySelector("#chart-waiting");
const chartStateMessage = chartWaiting.querySelector(".chart-state-message");
const chartRetry = document.querySelector("#chart-retry");
const chartStatus = document.querySelector("#chart-status");
const dexLink = document.querySelector(".dex-link");
const marketStats = Object.fromEntries(
  [...document.querySelectorAll("[data-stat]")].map((element) => [element.dataset.stat, element])
);
let selectedPair = null;
let marketRefreshInterval = null;
let marketRequestController = null;
let isMarketRequestInFlight = false;
let historyRequestController = null;
let historyRequestedPairAddress = null;
let chartPoints = [];
let renderedChartPoints = [];
let chartRenderFrame = null;
let chartPanFrame = null;
let chartYAxis = null;
let pinChartToLatest = true;
let chartDragStartX = 0;
let chartDragStartScroll = 0;
let isChartDragging = false;
let loadedHistoryPageCount = 0;
const historyCache = new Map();

const safeNumber = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

const formatCurrency = (value) => {
  const number = safeNumber(value);
  if (number === null) return "—";
  if (Math.abs(number) < .01) return `$${number.toLocaleString("en-US", { maximumSignificantDigits: 6 })}`;
  return number.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
};

const formatCompactNumber = (value, currency = false) => {
  const number = safeNumber(value);
  if (number === null) return "—";
  const formatted = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(number);
  return currency ? `$${formatted}` : formatted;
};

const formatPercent = (value) => {
  const number = safeNumber(value);
  if (number === null) return "—";
  const sign = number > 0 ? "+" : number < 0 ? "−" : "";
  return `${sign}${Math.abs(number).toFixed(2)}%`;
};

const setStat = (name, value, tone = "") => {
  const element = marketStats[name];
  element.textContent = value;
  element.classList.remove("positive", "negative");
  if (tone) element.classList.add(tone);
};

const parsePairStatistics = (pair) => {
  const marketCap = safeNumber(pair.marketCap) ?? safeNumber(pair.fdv);
  const change = safeNumber(pair.priceChange?.h24);
  return {
    price: formatCurrency(pair.priceUsd),
    marketCap: formatCompactNumber(marketCap, true),
    liquidity: formatCompactNumber(pair.liquidity?.usd, true),
    volume: formatCompactNumber(pair.volume?.h24, true),
    change: formatPercent(change),
    changeTone: change === null ? "" : change >= 0 ? "positive" : "negative",
    buys: formatCompactNumber(pair.txns?.h24?.buys),
    sells: formatCompactNumber(pair.txns?.h24?.sells)
  };
};

const updateMarketPanel = (pair) => {
  const stats = parsePairStatistics(pair);
  const baseSymbol = pair.baseToken?.symbol || "GAPPY";
  const quoteSymbol = pair.quoteToken?.symbol || CONFIG.quoteSymbol;
  const dexLabel = pair.labels?.[0] ? `${pair.dexId} ${pair.labels[0]}` : pair.dexId;

  marketSymbol.textContent = `${baseSymbol} / ${quoteSymbol}`;
  marketNetwork.textContent = `${pair.chainId} · ${dexLabel}`.toUpperCase();
  setStat("price", stats.price);
  setStat("market-cap", stats.marketCap);
  setStat("liquidity", stats.liquidity);
  setStat("volume", stats.volume);
  setStat("change", stats.change, stats.changeTone);
  setStat("buys", stats.buys);
  setStat("sells", stats.sells);
};

const isValidGappyPair = (pair) => {
  if (!pair || typeof pair !== "object") return false;
  return pair.chainId?.toLowerCase() === CONFIG.chainSlug &&
    pair.baseToken?.address?.toLowerCase() === CONFIG.tokenAddress.toLowerCase() &&
    pair.quoteToken?.symbol?.toUpperCase() === CONFIG.quoteSymbol &&
    typeof pair.pairAddress === "string" && pair.pairAddress.length > 0;
};

const selectPrimaryPair = (pairs) => pairs
  .filter(isValidGappyPair)
  .sort((left, right) => {
    const leftPreferred = left.dexId?.toLowerCase() === CONFIG.preferredDex ? 1 : 0;
    const rightPreferred = right.dexId?.toLowerCase() === CONFIG.preferredDex ? 1 : 0;
    if (leftPreferred !== rightPreferred) return rightPreferred - leftPreferred;
    return (safeNumber(right.liquidity?.usd) ?? -1) - (safeNumber(left.liquidity?.usd) ?? -1);
  })[0] || null;

const buildDexscreenerPairUrl = (pair) => {
  if (typeof pair?.url === "string" && pair.url.startsWith("https://dexscreener.com/")) return pair.url;
  if (pair?.chainId && pair?.pairAddress) {
    return `https://dexscreener.com/${encodeURIComponent(pair.chainId)}/${encodeURIComponent(pair.pairAddress)}`;
  }
  return null;
};

const showChartLoading = () => {
  chartStateMessage.textContent = "LOADING REAL MARKET HISTORY...";
  chartRetry.hidden = true;
  chartWaiting.classList.remove("hidden", "is-error");
};

const showChartFailure = (message) => {
  chartStateMessage.textContent = message;
  chartRetry.hidden = false;
  chartWaiting.classList.remove("hidden");
  chartWaiting.classList.add("is-error");
  chartStatus.textContent = "Chart unavailable";
  chartStatus.classList.add("error");
};

const enableDexscreenerLink = (pairUrl) => {
  dexLink.href = pairUrl;
  dexLink.classList.remove("is-disabled");
  dexLink.removeAttribute("aria-disabled");
};

/* ---------- Truthful GeckoTerminal OHLCV line chart ---------- */
const SVG_NS = "http://www.w3.org/2000/svg";

const createSvgElement = (name, attributes = {}) => {
  const element = document.createElementNS(SVG_NS, name);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, String(value)));
  return element;
};

const formatChartPrice = (value) => {
  const price = safeNumber(value);
  if (price === null) return "—";
  const decimalPlaces = Math.abs(price) < .0001 ? 8 : Math.abs(price) < .01 ? 7 : Math.abs(price) < 1 ? 4 : 2;
  return `$${price.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: decimalPlaces })}`;
};

const formatChartTime = (timestamp, duration) => new Date(timestamp).toLocaleString("en-US", duration > 86400000
  ? { day: "numeric", month: "short" }
  : { hour: "2-digit", minute: "2-digit" });

const parseOhlcvResponse = (payload) => {
  const candles = payload?.data?.attributes?.ohlcv_list;
  if (!Array.isArray(candles)) throw new Error("GeckoTerminal returned malformed OHLCV data");
  return candles;
};

const normalizePricePoints = (candles) => {
  const uniquePoints = new Map();
  candles.forEach((candle) => {
    if (!Array.isArray(candle) || candle.length < 6) return;
    const timestamp = safeNumber(candle[0]);
    const close = safeNumber(candle[4]);
    const volume = safeNumber(candle[5]);
    if (timestamp === null || close === null || timestamp <= 0 || close <= 0) return;
    uniquePoints.set(timestamp, { timestamp: timestamp * 1000, price: close, volume });
  });
  return [...uniquePoints.values()].sort((left, right) => left.timestamp - right.timestamp);
};

const calculateChartDomain = (points) => {
  const prices = points.map((point) => point.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const realRange = maxPrice - minPrice;
  const padding = realRange > 0 ? realRange * .08 : Math.max(minPrice * .02, 1e-12);
  const paddedMinimum = Math.max(minPrice - padding, minPrice * .1);
  return { minPrice: paddedMinimum, maxPrice: maxPrice + padding, minValue: minPrice, maxValue: maxPrice };
};

const buildLinePath = (points) => points.map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(" ");

const buildAreaPath = (points, baseline) => {
  if (!points.length) return "";
  return `${buildLinePath(points)} L${points.at(-1).x.toFixed(2)},${baseline.toFixed(2)} L${points[0].x.toFixed(2)},${baseline.toFixed(2)} Z`;
};

const renderChartGrid = ({ width, viewportWidth, height, padding, domain }) => {
  const gridElements = [];
  const axisElements = [];
  const lineCount = viewportWidth < 520 ? 4 : 5;
  for (let index = 0; index < lineCount; index += 1) {
    const ratio = index / (lineCount - 1);
    const y = padding.top + ratio * (height - padding.top - padding.bottom);
    const price = domain.maxPrice - ratio * (domain.maxPrice - domain.minPrice);
    gridElements.push(createSvgElement("line", { x1: padding.left, x2: width - padding.right, y1: y, y2: y }));
    const label = createSvgElement("text", { x: viewportWidth - 8, y: y + 4, "text-anchor": "end" });
    label.textContent = formatChartPrice(price);
    axisElements.push(label);
  }
  chartGrid.replaceChildren(...gridElements);
  return axisElements;
};

const renderChartAxes = ({ points, width, height, padding, duration, axisElements }) => {
  const labelCount = Math.max(4, Math.floor((width - padding.left - padding.right) / 180) + 1);
  const usedIndexes = new Set();
  const timeLabels = [];
  for (let index = 0; index < labelCount; index += 1) {
    const pointIndex = Math.round(index * (points.length - 1) / (labelCount - 1));
    if (usedIndexes.has(pointIndex)) continue;
    usedIndexes.add(pointIndex);
    const point = points[pointIndex];
    const label = createSvgElement("text", { x: point.x, y: height - 13, "text-anchor": index === 0 ? "start" : index === labelCount - 1 ? "end" : "middle" });
    label.textContent = formatChartTime(point.timestamp, duration);
    timeLabels.push(label);
  }
  chartYAxis = createSvgElement("g", { class: "chart-y-axis" });
  chartYAxis.replaceChildren(...axisElements);
  const chartXAxis = createSvgElement("g", { class: "chart-x-axis" });
  chartXAxis.replaceChildren(...timeLabels);
  chartAxisLabels.replaceChildren(chartYAxis, chartXAxis);
};

const updateStickyYAxis = () => {
  if (!chartYAxis) return;
  chartYAxis.setAttribute("transform", `translate(${Math.round(lineChart.scrollLeft)} 0)`);
};

const schedulePanUpdate = () => {
  if (chartPanFrame !== null) return;
  chartPanFrame = window.requestAnimationFrame(() => {
    chartPanFrame = null;
    updateStickyYAxis();
  });
};

const renderLineChart = (points) => {
  if (points.length < 2) return;
  const rect = lineChart.getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  const viewportWidth = Math.round(rect.width);
  const width = Math.max(viewportWidth, Math.round((points.length - 1) * 6 + 114));
  const height = Math.round(rect.height);
  const padding = viewportWidth < 520
    ? { left: 12, right: 58, top: 22, bottom: 34 }
    : { left: 26, right: 88, top: 28, bottom: 40 };
  const domain = calculateChartDomain(points);
  const firstTime = points[0].timestamp;
  const lastTime = points.at(-1).timestamp;
  const duration = Math.max(lastTime - firstTime, 1);
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;

  renderedChartPoints = points.map((point) => ({
    ...point,
    x: padding.left + (point.timestamp - firstTime) / duration * plotWidth,
    y: padding.top + (domain.maxPrice - point.price) / (domain.maxPrice - domain.minPrice) * plotHeight
  }));

  chartSvg.style.setProperty("--chart-content-width", `${width}px`);
  chartSvg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  chartHitArea.setAttribute("x", "0");
  chartHitArea.setAttribute("y", "0");
  chartHitArea.setAttribute("width", String(width));
  chartHitArea.setAttribute("height", String(height));
  chartLine.setAttribute("d", buildLinePath(renderedChartPoints));
  chartArea.setAttribute("d", buildAreaPath(renderedChartPoints, height - padding.bottom));

  const axisElements = renderChartGrid({ width, viewportWidth, height, padding, domain });
  renderChartAxes({ points: renderedChartPoints, width, height, padding, duration, axisElements });

  const latest = renderedChartPoints.at(-1);
  const latestDot = createSvgElement("circle", { cx: latest.x, cy: latest.y, r: 3.2 });
  const latestLabel = createSvgElement("text", { x: width - 8, y: latest.y, "text-anchor": "end", "dominant-baseline": "middle" });
  latestLabel.textContent = formatChartPrice(latest.price);
  chartCurrentPrice.replaceChildren(latestDot, latestLabel);

  chartAccessibleSummary.textContent = `GAPPY USD price from ${new Date(firstTime).toLocaleString()} to ${new Date(lastTime).toLocaleString()}. Starting price ${formatChartPrice(points[0].price)}. Latest price ${formatChartPrice(points.at(-1).price)}. Highest price ${formatChartPrice(domain.maxValue)}. Lowest price ${formatChartPrice(domain.minValue)}.`;

  if (pinChartToLatest) {
    lineChart.scrollLeft = lineChart.scrollWidth - lineChart.clientWidth;
    pinChartToLatest = false;
  }
  updateStickyYAxis();
};

const scheduleChartRender = () => {
  if (chartRenderFrame !== null) window.cancelAnimationFrame(chartRenderFrame);
  chartRenderFrame = window.requestAnimationFrame(() => {
    chartRenderFrame = null;
    renderLineChart(chartPoints);
  });
};

const findNearestPoint = (pointerX) => renderedChartPoints.reduce((nearest, point) =>
  !nearest || Math.abs(point.x - pointerX) < Math.abs(nearest.x - pointerX) ? point : nearest, null);

const showPointTooltip = (event) => {
  if (!renderedChartPoints.length || isChartDragging) return;
  const rect = lineChart.getBoundingClientRect();
  const point = findNearestPoint(event.clientX - rect.left + lineChart.scrollLeft);
  if (!point) return;

  const crosshairLine = createSvgElement("line", { x1: point.x, x2: point.x, y1: 28, y2: rect.height - 40 });
  const marker = createSvgElement("circle", { cx: point.x, cy: point.y, r: 4 });
  chartCrosshair.replaceChildren(crosshairLine, marker);
  chartCrosshair.hidden = false;

  const price = document.createElement("strong");
  price.textContent = formatChartPrice(point.price);
  const date = document.createElement("span");
  date.textContent = new Date(point.timestamp).toLocaleString();
  const volume = document.createElement("span");
  volume.textContent = point.volume === null ? "" : ` · Vol ${formatCompactNumber(point.volume, true)}`;
  chartTooltip.replaceChildren(price, date, volume);
  chartTooltip.hidden = false;
  const tooltipWidth = chartTooltip.offsetWidth;
  const visibleLeft = lineChart.scrollLeft;
  const visibleRight = visibleLeft + lineChart.clientWidth;
  const left = Math.min(Math.max(point.x + 12, visibleLeft + 8), visibleRight - tooltipWidth - 8);
  const top = Math.min(Math.max(point.y - 54, 8), rect.height - chartTooltip.offsetHeight - 8);
  chartTooltip.style.left = `${left}px`;
  chartTooltip.style.top = `${top}px`;
};

const handleChartPointerDown = (event) => {
  if (event.pointerType === "mouse") {
    chartDragStartX = event.clientX;
    chartDragStartScroll = lineChart.scrollLeft;
    isChartDragging = false;
    chartHitArea.setPointerCapture?.(event.pointerId);
  }
  showPointTooltip(event);
};

const handleChartPointerMove = (event) => {
  if (event.pointerType === "mouse" && (event.buttons & 1)) {
    const delta = event.clientX - chartDragStartX;
    if (Math.abs(delta) > 3) isChartDragging = true;
    if (isChartDragging) {
      lineChart.scrollLeft = chartDragStartScroll - delta;
      chartCrosshair.hidden = true;
      chartTooltip.hidden = true;
      schedulePanUpdate();
      event.preventDefault();
      return;
    }
  }
  if (event.pointerType !== "touch") showPointTooltip(event);
};

const handleChartPointerUp = (event) => {
  chartHitArea.releasePointerCapture?.(event.pointerId);
  window.requestAnimationFrame(() => { isChartDragging = false; });
};

const hidePointTooltip = (event) => {
  if (event.pointerType && event.pointerType !== "mouse") return;
  chartCrosshair.hidden = true;
  chartTooltip.hidden = true;
};

const buildOhlcvUrl = (pairAddress, beforeTimestamp = null) => {
  const endpoint = new URL(`https://api.geckoterminal.com/api/v2/networks/${CONFIG.geckoNetworkId}/pools/${encodeURIComponent(pairAddress)}/ohlcv/minute`);
  endpoint.searchParams.set("aggregate", String(CONFIG.historyAggregate));
  endpoint.searchParams.set("limit", String(CONFIG.historyLimit));
  endpoint.searchParams.set("currency", "usd");
  endpoint.searchParams.set("token", "base");
  if (beforeTimestamp !== null) endpoint.searchParams.set("before_timestamp", String(beforeTimestamp));
  return endpoint.toString();
};

const fetchPoolOhlcv = async ({ pairAddress, signal }) => {
  const candles = [];
  let beforeTimestamp = null;
  let previousEarliest = null;
  let pageCount = 0;

  while (pageCount < 25) {
    const response = await fetch(buildOhlcvUrl(pairAddress, beforeTimestamp), { headers: { Accept: "application/json" }, signal });
    if (!response.ok) throw new Error(`GeckoTerminal OHLCV returned ${response.status}`);
    const pageCandles = parseOhlcvResponse(await response.json());
    pageCount += 1;
    candles.push(...pageCandles);
    if (pageCandles.length < CONFIG.historyLimit) break;

    const timestamps = pageCandles.map((candle) => safeNumber(candle?.[0])).filter((timestamp) => timestamp !== null);
    const earliest = timestamps.length ? Math.min(...timestamps) : null;
    if (earliest === null || (previousEarliest !== null && earliest >= previousEarliest)) break;
    previousEarliest = earliest;
    beforeTimestamp = earliest;
  }

  if (pageCount === 25) throw new Error("GeckoTerminal OHLCV pagination safety limit reached");
  return { candles, pageCount };
};

const loadHistoricalChart = async (pair, { force = false } = {}) => {
  const cacheKey = `${CONFIG.geckoNetworkId}:${pair.pairAddress.toLowerCase()}:15m`;
  historyRequestedPairAddress = pair.pairAddress;
  if (!force && historyCache.has(cacheKey)) {
    const cachedHistory = historyCache.get(cacheKey);
    chartPoints = cachedHistory.points;
    loadedHistoryPageCount = cachedHistory.pageCount;
    pinChartToLatest = true;
    chartWaiting.classList.add("hidden");
    scheduleChartRender();
    return;
  }

  historyRequestController?.abort();
  historyRequestController = new AbortController();
  showChartLoading();

  try {
    const history = await fetchPoolOhlcv({ pairAddress: pair.pairAddress, signal: historyRequestController.signal });
    if (selectedPair?.pairAddress.toLowerCase() !== pair.pairAddress.toLowerCase()) return;
    const points = normalizePricePoints(history.candles);
    if (points.length < 2) {
      showChartFailure("NOT ENOUGH MARKET HISTORY YET");
      return;
    }

    historyCache.set(cacheKey, { points, pageCount: history.pageCount });
    chartPoints = points;
    loadedHistoryPageCount = history.pageCount;
    pinChartToLatest = true;
    chartWaiting.classList.add("hidden");
    chartStatus.classList.remove("error");
    chartStatus.textContent = `${points.length} real candles · 15m`;
    scheduleChartRender();
  } catch (error) {
    if (error.name === "AbortError") return;
    console.error("Unable to load verified GAPPY pool history.", error);
    showChartFailure("REAL PRICE HISTORY TEMPORARILY UNAVAILABLE");
  }
};

const fetchTokenPairs = async () => {
  marketRequestController?.abort();
  marketRequestController = new AbortController();
  const response = await fetch(DEX_API_URL, {
    headers: { Accept: "application/json" },
    signal: marketRequestController.signal
  });
  if (!response.ok) throw new Error(`Dexscreener API returned ${response.status}`);
  const data = await response.json();
  const pairs = Array.isArray(data) ? data : data?.pairs;
  if (!Array.isArray(pairs)) throw new Error("Dexscreener token lookup returned malformed data");
  return pairs;
};

const resolveGappyMarket = async ({ initial = false } = {}) => {
  if ((document.hidden && !initial) || isMarketRequestInFlight) return;
  isMarketRequestInFlight = true;
  if (initial) showChartLoading();

  try {
    const pairs = await fetchTokenPairs();
    const pair = selectPrimaryPair(pairs);
    if (!pair) {
      if (!selectedPair) showChartFailure("GAPPY / WETH PAIR NOT FOUND");
      else {
        chartStatus.textContent = "Summary temporarily unavailable";
        chartStatus.classList.add("error");
      }
      return;
    }

    updateMarketPanel(pair);
    const pairUrl = buildDexscreenerPairUrl(pair);
    if (!pairUrl) throw new Error("Selected pair has no valid Dexscreener URL");
    enableDexscreenerLink(pairUrl);
    const pairChanged = selectedPair?.pairAddress.toLowerCase() !== pair.pairAddress.toLowerCase();
    selectedPair = pair;
    chartStatus.classList.remove("error");
    if (pairChanged || historyRequestedPairAddress?.toLowerCase() !== pair.pairAddress.toLowerCase()) {
      await loadHistoricalChart(pair);
    }

    if (marketRefreshInterval === null) {
      marketRefreshInterval = window.setInterval(() => resolveGappyMarket(), CONFIG.refreshMs);
    }
  } catch (error) {
    if (error.name === "AbortError") return;
    console.error("Unable to resolve the canonical GAPPY market.", error);
    if (!selectedPair) showChartFailure("CHART TEMPORARILY UNAVAILABLE");
    else {
      chartStatus.textContent = "Summary temporarily unavailable";
      chartStatus.classList.add("error");
    }
  } finally {
    isMarketRequestInFlight = false;
  }
};

const initializeGappyMarket = () => {
  chartRetry.addEventListener("click", () => selectedPair
    ? loadHistoricalChart(selectedPair, { force: true })
    : resolveGappyMarket({ initial: true }));
  chartHitArea.addEventListener("pointerdown", handleChartPointerDown);
  chartHitArea.addEventListener("pointermove", handleChartPointerMove);
  chartHitArea.addEventListener("pointerup", handleChartPointerUp);
  chartHitArea.addEventListener("pointercancel", handleChartPointerUp);
  chartHitArea.addEventListener("pointerleave", hidePointTooltip);
  lineChart.addEventListener("scroll", schedulePanUpdate, { passive: true });
  lineChart.addEventListener("wheel", (event) => {
    if (!event.shiftKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    event.preventDefault();
    lineChart.scrollLeft += event.deltaY;
    schedulePanUpdate();
  }, { passive: false });
  new ResizeObserver(() => {
    const maximumScroll = lineChart.scrollWidth - lineChart.clientWidth;
    if (maximumScroll - lineChart.scrollLeft < 4) pinChartToLatest = true;
    scheduleChartRender();
  }).observe(lineChart);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) resolveGappyMarket({ initial: !selectedPair });
  });
  window.addEventListener("pagehide", () => {
    marketRequestController?.abort();
    historyRequestController?.abort();
    if (chartRenderFrame !== null) window.cancelAnimationFrame(chartRenderFrame);
    if (chartPanFrame !== null) window.cancelAnimationFrame(chartPanFrame);
    if (marketRefreshInterval !== null) window.clearInterval(marketRefreshInterval);
  }, { once: true });
  resolveGappyMarket({ initial: true });
};

window.addEventListener("DOMContentLoaded", initializeGappyMarket, { once: true });

/* ---------- Seamless hero ticker ---------- */
const HERO_TICKER_ITEMS = Object.freeze([
  "ETH TO 140K",
  "$GAPPY",
  "LIZARD",
  "ROBIN IN THE HOOD SZN.",
  "LIZARDRY",
  "$GAPPY"
]);

const heroTicker = document.querySelector(".marquee");
let heroTickerResizeFrame = null;

const createHeroTickerSequence = (isDuplicate = false) => {
  const sequence = document.createElement("div");
  sequence.className = "marquee-group";
  if (isDuplicate) sequence.setAttribute("aria-hidden", "true");
  HERO_TICKER_ITEMS.forEach((item) => {
    const label = document.createElement("span");
    const separator = document.createElement("i");
    label.textContent = item;
    separator.textContent = "•";
    separator.setAttribute("aria-hidden", "true");
    sequence.append(label, separator);
  });
  return sequence;
};

const measureHeroTicker = () => {
  heroTickerResizeFrame = null;
  const track = heroTicker.querySelector(".marquee-track");
  const sequence = heroTicker.querySelector(".marquee-group");
  const sequenceWidth = sequence.getBoundingClientRect().width;
  const requiredCopies = Math.ceil(heroTicker.clientWidth / sequenceWidth) + 2;
  track.querySelectorAll('.marquee-group[aria-hidden="true"]').forEach((duplicate) => duplicate.remove());
  const duplicateFragment = document.createDocumentFragment();
  for (let index = 1; index < requiredCopies; index += 1) {
    duplicateFragment.appendChild(createHeroTickerSequence(true));
  }
  track.appendChild(duplicateFragment);
  heroTicker.style.setProperty("--ticker-distance", `${sequenceWidth}px`);
  heroTicker.dataset.copyCount = String(requiredCopies);
  heroTicker.classList.add("is-ready");
};

const scheduleHeroTickerMeasurement = () => {
  if (heroTickerResizeFrame !== null) return;
  heroTickerResizeFrame = window.requestAnimationFrame(measureHeroTicker);
};

const initializeHeroTicker = () => {
  const track = document.createElement("div");
  track.className = "marquee-track";
  track.append(createHeroTickerSequence(), createHeroTickerSequence(true));
  heroTicker.replaceChildren(track);
  scheduleHeroTickerMeasurement();
  document.fonts?.ready.then(scheduleHeroTickerMeasurement);
  const tickerResizeObserver = new ResizeObserver(scheduleHeroTickerMeasurement);
  tickerResizeObserver.observe(heroTicker);
  window.addEventListener("pagehide", () => {
    tickerResizeObserver.disconnect();
    if (heroTickerResizeFrame !== null) window.cancelAnimationFrame(heroTickerResizeFrame);
  }, { once: true });
};

initializeHeroTicker();

/* ---------- Four-row seamless artwork marquee ---------- */
const GALLERY_ROWS = Object.freeze([
  Object.freeze(Array.from({ length: 11 }, (_, index) => `assets/pict${index + 1}.jpg`)),
  Object.freeze(Array.from({ length: 11 }, (_, index) => `assets/pict${index + 12}.jpg`)),
  Object.freeze(Array.from({ length: 11 }, (_, index) => `assets/pict${index + 23}.jpg`)),
  Object.freeze(Array.from({ length: 11 }, (_, index) => `assets/pict${index + 34}.jpg`))
]);

const GALLERY_DIMENSIONS = Object.freeze([
  [229, 240], [360, 256], [230, 240], [360, 240], [221, 240], [240, 233], [227, 240], [360, 236], [360, 245], [360, 238], [360, 241],
  [360, 269], [680, 340], [360, 276], [270, 360], [219, 360], [198, 240], [270, 360], [240, 239], [360, 208], [272, 360], [360, 237],
  [360, 201], [360, 237], [221, 240], [360, 211], [360, 227], [360, 196], [360, 259], [360, 201], [360, 203], [680, 345], [360, 237],
  [360, 230], [360, 250], [209, 240], [679, 286], [223, 360], [360, 201], [240, 234], [240, 237], [240, 196], [239, 240], [360, 224]
]);

const galleryMarquee = document.querySelector(".gallery-marquee");
let galleryResizeFrame = null;

const createGalleryImage = (asset, artworkNumber, isDuplicate, rowIndex) => {
  const tile = document.createElement("div");
  const image = document.createElement("img");
  tile.className = "gallery-tile";
  image.src = asset;
  image.alt = isDuplicate ? "" : `Gappy artwork ${artworkNumber}`;
  [image.width, image.height] = GALLERY_DIMENSIONS[artworkNumber - 1];
  image.loading = rowIndex === 0 && artworkNumber <= 6 ? "eager" : "lazy";
  image.decoding = "async";
  image.addEventListener("load", scheduleGalleryMeasurement, { once: true });
  image.addEventListener("error", () => {
    const row = tile.closest(".gallery-row");
    const failedSource = image.getAttribute("src");
    row?.querySelectorAll(".gallery-tile").forEach((candidate) => {
      if (candidate.querySelector("img")?.getAttribute("src") === failedSource) candidate.classList.add("is-broken");
    });
    scheduleGalleryMeasurement();
  }, { once: true });
  tile.appendChild(image);
  return tile;
};

const createGallerySequence = (rowAssets, rowStartIndex, isDuplicate, rowIndex) => {
  const sequence = document.createElement("div");
  sequence.className = "gallery-sequence";
  if (isDuplicate) sequence.setAttribute("aria-hidden", "true");
  rowAssets.forEach((asset, index) => sequence.appendChild(
    createGalleryImage(asset, rowStartIndex + index, isDuplicate, rowIndex)
  ));
  return sequence;
};

const createGalleryRow = (rowAssets, rowIndex) => {
  const row = document.createElement("div");
  const track = document.createElement("div");
  const rowStartIndex = rowIndex * 11 + 1;
  row.className = `gallery-row gallery-row--${rowIndex % 2 === 0 ? "right" : "left"}`;
  row.dataset.rowIndex = String(rowIndex);
  track.className = "gallery-track";
  track.append(
    createGallerySequence(rowAssets, rowStartIndex, false, rowIndex),
    createGallerySequence(rowAssets, rowStartIndex, true, rowIndex)
  );
  row.appendChild(track);
  return row;
};

const measureGalleryRows = () => {
  galleryResizeFrame = null;
  galleryMarquee.querySelectorAll(".gallery-row").forEach((row) => {
    const sequence = row.querySelector(".gallery-sequence");
    const track = row.querySelector(".gallery-track");
    const trackGap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    const sequenceDistance = sequence.getBoundingClientRect().width + trackGap;
    const needsUltrawideCopy = galleryMarquee.clientWidth > sequenceDistance;
    const ultrawideCopy = track.querySelector(".gallery-sequence--ultrawide");
    if (needsUltrawideCopy && !ultrawideCopy) {
      const rowIndex = Number(row.dataset.rowIndex);
      const extraSequence = createGallerySequence(GALLERY_ROWS[rowIndex], rowIndex * 11 + 1, true, rowIndex);
      extraSequence.classList.add("gallery-sequence--ultrawide");
      track.appendChild(extraSequence);
    } else if (!needsUltrawideCopy && ultrawideCopy) {
      ultrawideCopy.remove();
    }
    row.style.setProperty("--gallery-distance", `${sequenceDistance}px`);
    row.classList.add("is-ready");
  });
};

const scheduleGalleryMeasurement = () => {
  if (galleryResizeFrame !== null) return;
  galleryResizeFrame = window.requestAnimationFrame(measureGalleryRows);
};

const initializeGalleryMarquee = () => {
  const fragment = document.createDocumentFragment();
  GALLERY_ROWS.forEach((rowAssets, rowIndex) => fragment.appendChild(createGalleryRow(rowAssets, rowIndex)));
  galleryMarquee.replaceChildren(fragment);
  scheduleGalleryMeasurement();
  const galleryResizeObserver = new ResizeObserver(scheduleGalleryMeasurement);
  galleryResizeObserver.observe(galleryMarquee);
  window.addEventListener("pagehide", () => {
    galleryResizeObserver.disconnect();
    if (galleryResizeFrame !== null) window.cancelAnimationFrame(galleryResizeFrame);
  }, { once: true });
};

initializeGalleryMarquee();
createFloatingHeads();
