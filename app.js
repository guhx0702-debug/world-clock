'use strict';

(() => {
  /* ------------------------------------------------------------------------
   * 1. 配置
   * ---------------------------------------------------------------------- */

  const CITIES = Object.freeze([
    {
      id: 'shanghai', zh: '上海', en: 'Shanghai', countryZh: '中国', countryEn: 'China',
      tz: 'Asia/Shanghai', lat: 31.2304, lon: 121.4737,
      landmark: { src: 'assets/landmarks/shanghai.webp?v=8', w: '52%', h: '84%', right: '-1%', bottom: '-3%', pos: '50% 45%' },
    },
    {
      id: 'tokyo', zh: '东京', en: 'Tokyo', countryZh: '日本', countryEn: 'Japan',
      tz: 'Asia/Tokyo', lat: 35.6762, lon: 139.6503,
      landmark: { src: 'assets/landmarks/tokyo.webp?v=8', w: '44%', h: '94%', right: '1%', bottom: '-2%', pos: '50% 100%', fit: 'contain' },
    },
    {
      id: 'singapore', zh: '新加坡', en: 'Singapore', countryZh: '新加坡', countryEn: 'Singapore',
      tz: 'Asia/Singapore', lat: 1.3521, lon: 103.8198,
      landmark: { src: 'assets/landmarks/singapore.webp?v=8', w: '86%', h: '50%', right: '-5%', bottom: '-2%', pos: '50% 45%' },
    },
    {
      id: 'sydney', zh: '悉尼', en: 'Sydney', countryZh: '澳大利亚', countryEn: 'Australia',
      tz: 'Australia/Sydney', lat: -33.8688, lon: 151.2093,
      landmark: { src: 'assets/landmarks/sydney.webp?v=8', w: '82%', h: '54%', right: '-4%', bottom: '-2%', pos: '50% 55%' },
    },
    {
      id: 'dubai', zh: '迪拜', en: 'Dubai', countryZh: '阿联酋', countryEn: 'UAE',
      tz: 'Asia/Dubai', lat: 25.2048, lon: 55.2708,
      landmark: { src: 'assets/landmarks/dubai.webp?v=8', w: '32%', h: '90%', right: '4%', bottom: '-2%', pos: '50% 50%' },
    },
    {
      id: 'london', zh: '伦敦', en: 'London', countryZh: '英国', countryEn: 'United Kingdom',
      tz: 'Europe/London', lat: 51.5074, lon: -0.1278,
      landmark: { src: 'assets/landmarks/london.webp?v=8', w: '46%', h: '94%', right: '3%', bottom: '-3%', pos: '50% 42%' },
    },
    {
      id: 'new-york', zh: '纽约', en: 'New York', countryZh: '美国', countryEn: 'United States',
      tz: 'America/New_York', lat: 40.7128, lon: -74.006,
      landmark: { src: 'assets/landmarks/new-york.webp?v=8', w: '43%', h: '94%', right: '2%', bottom: '-2%', pos: '50% 100%', fit: 'contain' },
    },
    {
      id: 'los-angeles', zh: '洛杉矶', en: 'Los Angeles', countryZh: '美国', countryEn: 'United States',
      tz: 'America/Los_Angeles', lat: 34.0522, lon: -118.2437,
      landmark: { src: 'assets/landmarks/los-angeles.webp?v=8', w: '78%', h: '72%', right: '-4%', bottom: '-3%', pos: '50% 55%' },
    },
    {
      id: 'sao-paulo', zh: '圣保罗', en: 'São Paulo', countryZh: '巴西', countryEn: 'Brazil',
      tz: 'America/Sao_Paulo', lat: -23.5505, lon: -46.6333,
      landmark: { src: 'assets/landmarks/sao-paulo.webp?v=8', w: '76%', h: '68%', right: '-4%', bottom: '-2%', pos: '45% 50%' },
    },
  ]);

  const WEATHER_API = 'https://api.open-meteo.com/v1/forecast';
  const REFRESH_INTERVAL_MS = 10 * 60 * 1000;
  const FETCH_TIMEOUT_MS = 9000;
  const RETRY_DELAY_MS = 700;
  const CACHE_KEY = 'huanshi.weather.v1';
  const LANG_KEY = 'huanshi.lang';

  // WMO 天气代码 → 中英文描述 + 图标类别（Open-Meteo 官方分类）
  const WEATHER_CODES = {
    0: { labels: { zh: '晴', en: 'Clear' }, icon: 'clear' },
    1: { labels: { zh: '大致晴朗', en: 'Mostly clear' }, icon: 'clear' },
    2: { labels: { zh: '局部多云', en: 'Partly cloudy' }, icon: 'partly' },
    3: { labels: { zh: '阴', en: 'Overcast' }, icon: 'cloudy' },
    45: { labels: { zh: '有雾', en: 'Fog' }, icon: 'fog' },
    48: { labels: { zh: '雾凇', en: 'Rime fog' }, icon: 'fog' },
    51: { labels: { zh: '小毛毛雨', en: 'Light drizzle' }, icon: 'drizzle' },
    53: { labels: { zh: '毛毛雨', en: 'Drizzle' }, icon: 'drizzle' },
    55: { labels: { zh: '浓毛毛雨', en: 'Dense drizzle' }, icon: 'drizzle' },
    56: { labels: { zh: '冻毛毛雨', en: 'Freezing drizzle' }, icon: 'drizzle' },
    57: { labels: { zh: '强冻毛毛雨', en: 'Dense freezing drizzle' }, icon: 'drizzle' },
    61: { labels: { zh: '小雨', en: 'Light rain' }, icon: 'rain' },
    63: { labels: { zh: '中雨', en: 'Moderate rain' }, icon: 'rain' },
    65: { labels: { zh: '大雨', en: 'Heavy rain' }, icon: 'rain' },
    66: { labels: { zh: '冻雨', en: 'Freezing rain' }, icon: 'rain' },
    67: { labels: { zh: '强冻雨', en: 'Heavy freezing rain' }, icon: 'rain' },
    71: { labels: { zh: '小雪', en: 'Light snow' }, icon: 'snow' },
    73: { labels: { zh: '中雪', en: 'Moderate snow' }, icon: 'snow' },
    75: { labels: { zh: '大雪', en: 'Heavy snow' }, icon: 'snow' },
    77: { labels: { zh: '雪粒', en: 'Snow grains' }, icon: 'snow' },
    80: { labels: { zh: '阵雨', en: 'Rain showers' }, icon: 'rain' },
    81: { labels: { zh: '中等阵雨', en: 'Moderate showers' }, icon: 'rain' },
    82: { labels: { zh: '强阵雨', en: 'Heavy showers' }, icon: 'rain' },
    85: { labels: { zh: '阵雪', en: 'Snow showers' }, icon: 'snow' },
    86: { labels: { zh: '强阵雪', en: 'Heavy snow showers' }, icon: 'snow' },
    95: { labels: { zh: '雷暴', en: 'Thunderstorm' }, icon: 'thunder' },
    96: { labels: { zh: '雷暴伴冰雹', en: 'Thunderstorm, hail' }, icon: 'thunder' },
    99: { labels: { zh: '强雷暴伴冰雹', en: 'Severe hail storm' }, icon: 'thunder' },
  };
  const UNKNOWN_WEATHER = { labels: { zh: '天气未知', en: 'Unknown weather' }, icon: 'cloudy' };

  const I18N = {
    zh: {
      'meta.title': '寰时 · 世界此刻',
      'meta.description': '寰时：九座全球城市的当地时间、日期与实时天气，一张会随晨昏变化的城市看板。',
      'skip': '跳到城市看板',
      'brand.aria': '寰时，回到页首',
      'utc.title': '协调世界时',
      'refresh': '刷新天气',
      'refresh.loading': '同步中',
      'refresh.aria': '刷新九个城市的天气',
      'refresh.ariaLoading': '正在刷新九个城市的天气',
      'lang.ariaEn': 'Switch to English',
      'lang.ariaZh': '切换到中文',
      'lang.switched': '已切换为中文',
      'hero.eyebrowRegion': '全球九城',
      'hero.title1': '九座城市，',
      'hero.title2': '同一个此刻。',
      'hero.lede': '从上海到圣保罗，同一秒钟落在不同的时区。看看每座城市此刻的日期、时间与天气。',
      'hero.pointsAria': '看板说明',
      'hero.pointTime': '当地时间每秒校准',
      'hero.pointWeather': '天气每十分钟更新',
      'local.aria': '你的本地时间',
      'local.label': '你所在的地方，此刻是',
      'local.timeAria': '你的当前时间',
      'local.loadingDate': '正在读取设备时间…',
      'local.sync': '与你的设备时钟同步',
      'local.momentInitial': '本地时刻',
      'board.eyebrowRegion': '实时看板',
      'board.title': '九城此刻',
      'footer.prefix': '时间按各城市 IANA 时区计算，自动处理夏令时。天气数据来自 ',
      'footer.suffix': '，仅供参考。',
      'footer.top': '回到顶部',
      'footer.credits': '图片版权',
      'status.loading': '正在同步天气…',
      'status.loadingManual': '正在重新同步天气…',
      'status.live': '实时天气 · {time} 更新',
      'status.partial': '已更新 {live} 城 · {remaining} 城稍后重试',
      'status.stale': '暂用缓存 · {time} 更新',
      'status.error': '天气暂时不可用，时间仍准时',
      'toast.allLive': '九个城市的天气已更新',
      'toast.partialBoth': '已更新 {live} 个城市，{cached} 个保留缓存，{missing} 个暂缺',
      'toast.partialCached': '已更新 {live} 个城市，{cached} 个继续显示缓存',
      'toast.partialMissing': '已更新 {live} 个城市，{missing} 个暂缺，稍后再试',
      'toast.failedCached': '天气刷新失败，继续显示上次缓存',
      'toast.failedNone': '天气服务暂时没有响应，请稍后再试',
      'weather.loading': '正在同步天气',
      'weather.error': '天气暂不可用',
      'weather.retry': '点右上角重新同步',
      'weather.feels': '体感 {temp}',
      'weather.high': '最高',
      'weather.low': '最低',
      'metric.wind': '风速',
      'metric.humidity': '湿度',
      'metric.pop': '降水概率',
      'metric.aria': '天气指标',
      'range.aria': '今日最高与最低气温',
      'clock.aria': '当地时间',
      'badge.title': '相对于你所在时区的日期',
      'sun.unavailable': '日出日落时间暂不可用',
      'sun.sunrise': '日出',
      'sun.sunset': '日落',
      'sun.day': '日出 {rise}，日落 {set}，白昼已过 {percent}%',
      'sun.night': '太阳已落山。日落 {set}，日出 {rise}，夜晚已过 {percent}%',
      'phase.night': '夜晚',
      'phase.dawn': '破晓',
      'phase.day': '白昼',
      'phase.dusk': '黄昏',
      'moment.late': '深夜',
      'moment.early': '清晨',
      'moment.morning': '上午',
      'moment.midday': '午后',
      'moment.afternoon': '下午',
      'moment.evening': '傍晚',
      'moment.night': '夜晚',
      'rel.tomorrow': '已是明天',
      'rel.twoAhead': '已到后天',
      'rel.ahead': '比你早 {days} 天',
      'rel.yesterday': '还在昨天',
      'rel.twoBehind': '还在前天',
      'rel.behind': '比你晚 {days} 天',
    },
    en: {
      'meta.title': 'Huanshi · World Clock',
      'meta.description': 'Huanshi: live local dates, times, and weather for nine major cities worldwide, on a board that follows dawn and dusk.',
      'skip': 'Skip to city board',
      'brand.aria': 'Huanshi, back to top',
      'utc.title': 'Coordinated Universal Time',
      'refresh': 'Refresh',
      'refresh.loading': 'Syncing',
      'refresh.aria': 'Refresh weather for all nine cities',
      'refresh.ariaLoading': 'Refreshing weather for nine cities',
      'lang.ariaEn': 'Switch to English',
      'lang.ariaZh': 'Switch to Chinese',
      'lang.switched': 'Switched to English',
      'hero.eyebrowRegion': 'Nine cities',
      'hero.title1': 'Nine cities,',
      'hero.title2': 'one shared moment.',
      'hero.lede': "From Shanghai to São Paulo, one second lands in different time zones. See each city's date, time, and weather right now.",
      'hero.pointsAria': 'About this board',
      'hero.pointTime': 'Local time, ticked every second',
      'hero.pointWeather': 'Weather refreshed every 10 minutes',
      'local.aria': 'Your local time',
      'local.label': 'Right where you are, right now',
      'local.timeAria': 'Your current time',
      'local.loadingDate': 'Reading your device clock…',
      'local.sync': 'In sync with your device clock',
      'local.momentInitial': 'Local time',
      'board.eyebrowRegion': 'Live board',
      'board.title': 'Nine cities now',
      'footer.prefix': 'City times use IANA time zones and adjust for daylight saving automatically. Weather data from ',
      'footer.suffix': ', for reference only.',
      'footer.top': 'Back to top',
      'footer.credits': 'Photo credits',
      'status.loading': 'Syncing weather…',
      'status.loadingManual': 'Refreshing weather…',
      'status.live': 'Live weather · updated {time}',
      'status.partial': '{live} cities updated · {remaining} retrying soon',
      'status.stale': 'Cached weather · updated {time}',
      'status.error': 'Weather unavailable, clocks still ticking',
      'toast.allLive': 'Weather updated for all nine cities',
      'toast.partialBoth': '{live} cities updated, {cached} kept cached, {missing} unavailable',
      'toast.partialCached': '{live} cities updated, {cached} still showing cached weather',
      'toast.partialMissing': '{live} cities updated, {missing} unavailable for now',
      'toast.failedCached': 'Refresh failed, still showing cached weather',
      'toast.failedNone': 'Weather service is not responding. Please try again shortly.',
      'weather.loading': 'Syncing weather',
      'weather.error': 'Weather unavailable',
      'weather.retry': 'Use Refresh to try again',
      'weather.feels': 'Feels like {temp}',
      'weather.high': 'High',
      'weather.low': 'Low',
      'metric.wind': 'Wind',
      'metric.humidity': 'Humidity',
      'metric.pop': 'Precip. chance',
      'metric.aria': 'Weather metrics',
      'range.aria': "Today's high and low",
      'clock.aria': 'Local time',
      'badge.title': 'Relative to your local date',
      'sun.unavailable': 'Sunrise and sunset times unavailable',
      'sun.sunrise': 'Sunrise',
      'sun.sunset': 'Sunset',
      'sun.day': 'Sunrise {rise}, sunset {set}. {percent}% of daylight has passed.',
      'sun.night': 'After sunset. Sunset {set}, sunrise {rise}. {percent}% of the night has passed.',
      'phase.night': 'Night',
      'phase.dawn': 'Dawn',
      'phase.day': 'Day',
      'phase.dusk': 'Dusk',
      'moment.late': 'Late night',
      'moment.early': 'Early morning',
      'moment.morning': 'Morning',
      'moment.midday': 'Midday',
      'moment.afternoon': 'Afternoon',
      'moment.evening': 'Evening',
      'moment.night': 'Night',
      'rel.tomorrow': 'Already tomorrow',
      'rel.twoAhead': 'Two days ahead',
      'rel.ahead': '{days} days ahead',
      'rel.yesterday': 'Still yesterday',
      'rel.twoBehind': 'Two days behind',
      'rel.behind': '{days} days behind',
    },
  };

  const WEEKDAYS = {
    zh: {
      short: { Sun: '周日', Mon: '周一', Tue: '周二', Wed: '周三', Thu: '周四', Fri: '周五', Sat: '周六' },
      full: { Sun: '星期日', Mon: '星期一', Tue: '星期二', Wed: '星期三', Thu: '星期四', Fri: '星期五', Sat: '星期六' },
    },
    en: {
      short: { Sun: 'Sun', Mon: 'Mon', Tue: 'Tue', Wed: 'Wed', Thu: 'Thu', Fri: 'Fri', Sat: 'Sat' },
      full: { Sun: 'Sunday', Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday' },
    },
  };
  const MONTHS_SHORT_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MONTHS_LONG_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const ui = {
    skipLink: document.querySelector('.skip-link'),
    brandLink: document.querySelector('.brand'),
    utcChip: document.querySelector('.utc'),
    metaDescription: document.querySelector('meta[name="description"]'),
    utcTime: document.getElementById('utc-time'),
    langButton: document.getElementById('lang-button'),
    langLabel: document.getElementById('lang-label'),
    refreshButton: document.getElementById('refresh-button'),
    refreshLabel: document.getElementById('refresh-label'),
    localZone: document.getElementById('local-zone'),
    localHm: document.getElementById('local-hm'),
    localSec: document.getElementById('local-sec'),
    localDate: document.getElementById('local-date'),
    localMoment: document.getElementById('local-moment'),
    cityGrid: document.getElementById('city-grid'),
    statusLight: document.getElementById('status-light'),
    statusText: document.getElementById('status-text'),
    toast: document.getElementById('toast'),
  };

  /* ------------------------------------------------------------------------
   * 2. 状态
   * ---------------------------------------------------------------------- */

  const views = new Map();          // city.id → DOM 引用
  const weatherState = new Map();   // city.id → { data, status: 'live' | 'stale' | 'error', fetchedAt }
  let loadingWeather = false;
  let lastAttemptAt = 0;
  let lastLiveAt = 0;
  let localTimezone = resolveLocalTimezone();
  let currentLanguage = 'zh';
  let toastTimer = 0;
  let clockTimer = 0;

  /* ------------------------------------------------------------------------
   * 3. 小工具
   * ---------------------------------------------------------------------- */

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function delay(milliseconds) {
    return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
  }

  function finiteNumber(value) {
    if (value === null || value === undefined || value === '') return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  }

  function resolveLocalTimezone() {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    } catch {
      return 'UTC';
    }
  }

  function loadSavedLanguage() {
    try {
      return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'zh';
    } catch {
      return 'zh';
    }
  }

  function t(key, params) {
    const dictionary = I18N[currentLanguage] || I18N.zh;
    let text = dictionary[key];
    if (text === undefined) text = I18N.zh[key] ?? key;
    if (params) {
      for (const [name, value] of Object.entries(params)) {
        text = text.split(`{${name}}`).join(String(value));
      }
    }
    return text;
  }

  /* ------------------------------------------------------------------------
   * 4. 时间：把同一时刻投影到各城市的 IANA 时区
   * ---------------------------------------------------------------------- */

  const zonedFormatters = new Map();
  const offsetFormatters = new Map();

  function getZonedParts(date, timeZone) {
    let formatter = zonedFormatters.get(timeZone);
    if (!formatter) {
      formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        weekday: 'short',
        hourCycle: 'h23',
      });
      zonedFormatters.set(timeZone, formatter);
    }

    const parts = {};
    for (const part of formatter.formatToParts(date)) {
      if (part.type !== 'literal') parts[part.type] = part.value;
    }

    return {
      year: Number(parts.year),
      month: Number(parts.month),
      day: Number(parts.day),
      hour: Number(parts.hour),
      minute: Number(parts.minute),
      second: Number(parts.second),
      weekday: parts.weekday,
    };
  }

  function getOffsetLabel(timeZone, date) {
    try {
      let formatter = offsetFormatters.get(timeZone);
      if (!formatter) {
        formatter = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' });
        offsetFormatters.set(timeZone, formatter);
      }
      const raw = (formatter.formatToParts(date).find((part) => part.type === 'timeZoneName')?.value || 'GMT')
        .replace(/[−–]/g, '-');
      const match = raw.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
      if (!match) return 'UTC+00:00';
      return `UTC${match[1] === '-' ? '−' : '+'}${pad(match[2])}:${match[3] || '00'}`;
    } catch {
      return 'UTC+00:00';
    }
  }

  function civilDayNumber(parts) {
    return Math.floor(Date.UTC(parts.year, parts.month - 1, parts.day) / 86400000);
  }

  function formatCardDate(parts) {
    if (currentLanguage === 'en') {
      return `${MONTHS_SHORT_EN[parts.month - 1]} ${parts.day}, ${parts.year}`;
    }
    return `${parts.year}年${parts.month}月${parts.day}日`;
  }

  function formatCardWeekday(parts) {
    return WEEKDAYS[currentLanguage]?.short[parts.weekday] || WEEKDAYS.zh.short[parts.weekday] || '';
  }

  function formatLocalDate(parts) {
    if (currentLanguage === 'en') {
      return `${WEEKDAYS.en.full[parts.weekday] || ''}, ${MONTHS_LONG_EN[parts.month - 1]} ${parts.day}, ${parts.year}`;
    }
    return `${parts.year}年${parts.month}月${parts.day}日 · ${WEEKDAYS.zh.full[parts.weekday] || ''}`;
  }

  function localMomentLabel(hour) {
    if (hour < 5) return t('moment.late');
    if (hour < 8) return t('moment.early');
    if (hour < 12) return t('moment.morning');
    if (hour < 14) return t('moment.midday');
    if (hour < 17) return t('moment.afternoon');
    if (hour < 20) return t('moment.evening');
    if (hour < 23) return t('moment.night');
    return t('moment.late');
  }

  function relativeDayLabel(diff) {
    if (diff > 0) {
      if (diff === 1) return t('rel.tomorrow');
      if (diff === 2) return t('rel.twoAhead');
      return t('rel.ahead', { days: diff });
    }
    if (diff < 0) {
      const days = Math.abs(diff);
      if (days === 1) return t('rel.yesterday');
      if (days === 2) return t('rel.twoBehind');
      return t('rel.behind', { days });
    }
    return '';
  }

  function parseMinutes(isoString) {
    if (typeof isoString !== 'string') return null;
    const match = isoString.match(/T(\d{2}):(\d{2})/);
    if (!match) return null;
    return Number(match[1]) * 60 + Number(match[2]);
  }

  function formatIsoTime(isoString) {
    const minutes = parseMinutes(isoString);
    if (minutes === null) return '--:--';
    return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
  }

  function formatTemp(value) {
    const number = finiteNumber(value);
    if (number === null) return '--°';
    const rounded = Math.round(number);
    return `${rounded < 0 ? '−' : ''}${Math.abs(rounded)}°`;
  }

  /* ------------------------------------------------------------------------
   * 5. 晨昏：根据当天日出日落决定相位与弧线进度
   * ---------------------------------------------------------------------- */

  function approximatePhase(hour) {
    if (hour >= 5 && hour < 8) return 'dawn';
    if (hour >= 8 && hour < 17) return 'day';
    if (hour >= 17 && hour < 20) return 'dusk';
    return 'night';
  }

  function phaseFromSun(nowMinutes, sunrise, sunset) {
    if (sunrise === null || sunset === null || sunset <= sunrise) {
      return approximatePhase(nowMinutes / 60);
    }
    if (nowMinutes < sunrise || nowMinutes >= sunset) return 'night';

    // 破晓与黄昏各取白昼长度的 22%，最多 85 分钟
    const transition = Math.min(85, (sunset - sunrise) * 0.22);
    if (nowMinutes < sunrise + transition) return 'dawn';
    if (nowMinutes > sunset - transition) return 'dusk';
    return 'day';
  }

  function computeSunPath(nowMinutes, dayInfo) {
    const today = dayInfo.today;
    const sunrise = parseMinutes(today?.sunrise);
    const sunset = parseMinutes(today?.sunset);
    if (sunrise === null || sunset === null || sunset <= sunrise) return null;

    if (nowMinutes >= sunrise && nowMinutes < sunset) {
      return {
        mode: 'day',
        progress: clamp((nowMinutes - sunrise) / (sunset - sunrise), 0, 1),
        startTime: formatIsoTime(today.sunrise),
        endTime: formatIsoTime(today.sunset),
      };
    }

    if (nowMinutes >= sunset) {
      const tomorrowRise = parseMinutes(dayInfo.tomorrow?.sunrise) ?? sunrise;
      const nightLength = (1440 - sunset) + tomorrowRise;
      return {
        mode: 'night',
        progress: clamp(nightLength > 0 ? (nowMinutes - sunset) / nightLength : 0, 0, 1),
        startTime: formatIsoTime(today.sunset),
        endTime: dayInfo.tomorrow ? formatIsoTime(dayInfo.tomorrow.sunrise) : formatIsoTime(today.sunrise),
      };
    }

    // 凌晨：跨在昨天日落与今天日出之间
    const previousSunset = parseMinutes(dayInfo.yesterday?.sunset) ?? sunset;
    const nightLength = (1440 - previousSunset) + sunrise;
    return {
      mode: 'night',
      progress: clamp(nightLength > 0 ? (nowMinutes + 1440 - previousSunset) / nightLength : 0, 0, 1),
      startTime: formatIsoTime(dayInfo.yesterday?.sunset || today.sunset),
      endTime: formatIsoTime(today.sunrise),
    };
  }

  /* ------------------------------------------------------------------------
   * 6. 天气：请求、校验、缓存
   * ---------------------------------------------------------------------- */

  function weatherMeta(code) {
    const numericCode = finiteNumber(code);
    if (numericCode === null) return UNKNOWN_WEATHER;
    return WEATHER_CODES[numericCode] || UNKNOWN_WEATHER;
  }

  function weatherIconId(meta, isDay) {
    if (meta.icon === 'clear') return isDay ? 'w-clear-day' : 'w-clear-night';
    if (meta.icon === 'partly') return isDay ? 'w-partly-day' : 'w-partly-night';
    return `w-${meta.icon}`;
  }

  function buildWeatherUrl(city) {
    const params = new URLSearchParams({
      latitude: String(city.lat),
      longitude: String(city.lon),
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m',
      daily: 'sunrise,sunset,weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
      timezone: 'auto',
      past_days: '1',
      forecast_days: '2',
      wind_speed_unit: 'kmh',
    });
    return `${WEATHER_API}?${params.toString()}`;
  }

  function normalizeWeather(payload) {
    if (!payload || !payload.current || !payload.daily) {
      throw new Error('天气数据格式不完整');
    }

    const current = payload.current;
    const daily = payload.daily;
    const temperature = finiteNumber(current.temperature_2m);
    if (temperature === null) throw new Error('天气数据缺少当前气温');

    const times = Array.isArray(daily.time) ? daily.time : [];
    const days = times.map((date, index) => ({
      date,
      sunrise: daily.sunrise?.[index] ?? null,
      sunset: daily.sunset?.[index] ?? null,
      code: finiteNumber(daily.weather_code?.[index]),
      max: finiteNumber(daily.temperature_2m_max?.[index]),
      min: finiteNumber(daily.temperature_2m_min?.[index]),
      pop: finiteNumber(daily.precipitation_probability_max?.[index]),
    }));
    if (days.length === 0) throw new Error('天气数据缺少逐日预报');

    return {
      code: finiteNumber(current.weather_code),
      temp: temperature,
      feels: finiteNumber(current.apparent_temperature),
      humidity: finiteNumber(current.relative_humidity_2m),
      wind: finiteNumber(current.wind_speed_10m),
      isDay: Number(current.is_day) === 1,
      days,
    };
  }

  function isUsableWeather(data) {
    return Boolean(
      data &&
      finiteNumber(data.temp) !== null &&
      Array.isArray(data.days) &&
      data.days.length > 0 &&
      data.days.every((day) => day && typeof day.date === 'string')
    );
  }

  async function fetchCityWeather(city, signal) {
    const response = await fetch(buildWeatherUrl(city), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal,
    });
    if (!response.ok) throw new Error(`Open-Meteo HTTP ${response.status}`);
    const payload = await response.json();
    return normalizeWeather(payload);
  }

  async function requestCityWeather(city) {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    try {
      return await fetchCityWeather(city, controller.signal);
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  async function requestCityWeatherWithRetry(city) {
    try {
      return await requestCityWeather(city);
    } catch (firstError) {
      // 单个城市偶发超时或限流时，错开一点时间自动补取一次
      await delay(RETRY_DELAY_MS + Math.random() * 350);
      return requestCityWeather(city);
    }
  }

  function restoreWeatherCache() {
    let restored = 0;
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return 0;
      const saved = JSON.parse(raw);
      if (!saved || saved.version !== 1 || typeof saved.cities !== 'object') return 0;

      for (const city of CITIES) {
        const item = saved.cities[city.id];
        if (!item || !isUsableWeather(item.data)) continue;
        weatherState.set(city.id, {
          data: item.data,
          fetchedAt: finiteNumber(item.fetchedAt) || finiteNumber(saved.savedAt) || 0,
          status: 'stale',
        });
        restored += 1;
      }
    } catch {
      // 隐私模式、文件协议或损坏的缓存都不影响正常使用
      return restored;
    }
    return restored;
  }

  function saveWeatherCache() {
    const cities = {};
    for (const [id, entry] of weatherState) {
      if (entry.data && isUsableWeather(entry.data)) {
        cities[id] = { data: entry.data, fetchedAt: entry.fetchedAt };
      }
    }
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ version: 1, savedAt: Date.now(), cities }));
    } catch {
      // 缓存只是增强项；写入失败时页面照常工作
    }
  }

  function formatUpdateTime(timestamp) {
    if (!timestamp) return '--:--';
    const parts = getZonedParts(new Date(timestamp), localTimezone);
    const now = getZonedParts(new Date(), localTimezone);
    const hm = `${pad(parts.hour)}:${pad(parts.minute)}`;
    if (parts.year === now.year && parts.month === now.month && parts.day === now.day) return hm;
    if (currentLanguage === 'en') {
      const date = `${MONTHS_SHORT_EN[parts.month - 1]} ${parts.day}`;
      return parts.year === now.year ? `${date}, ${hm}` : `${date}, ${parts.year}, ${hm}`;
    }
    if (parts.year === now.year) return `${parts.month}月${parts.day}日 ${hm}`;
    return `${parts.year}年${parts.month}月${parts.day}日 ${hm}`;
  }

  function setStatus(state, text) {
    ui.statusLight.dataset.state = state;
    ui.statusText.textContent = text;
  }

  function renderWeatherStatus() {
    if (loadingWeather) return;

    const counts = { live: 0, stale: 0, error: 0 };
    let latestLive = 0;
    let latestStale = 0;

    for (const city of CITIES) {
      const entry = weatherState.get(city.id);
      if (!entry) continue;
      if (entry.status === 'live' && entry.data) {
        counts.live += 1;
        latestLive = Math.max(latestLive, entry.fetchedAt);
      } else if (entry.data) {
        counts.stale += 1;
        latestStale = Math.max(latestStale, entry.fetchedAt);
      } else {
        counts.error += 1;
      }
    }

    if (counts.live === CITIES.length) {
      setStatus('live', t('status.live', { time: formatUpdateTime(latestLive || lastLiveAt) }));
    } else if (counts.live > 0) {
      const remaining = counts.stale + counts.error;
      setStatus('stale', t('status.partial', { live: counts.live, remaining }));
    } else if (counts.stale > 0) {
      setStatus('stale', t('status.stale', { time: formatUpdateTime(latestStale) }));
    } else if (counts.error > 0) {
      setStatus('error', t('status.error'));
    } else {
      setStatus('loading', t('status.loading'));
    }
  }

  function updateRefreshButton(isLoading) {
    ui.refreshButton.disabled = isLoading;
    ui.refreshButton.classList.toggle('is-loading', isLoading);
    ui.refreshButton.setAttribute('aria-busy', isLoading ? 'true' : 'false');
    ui.refreshButton.setAttribute('aria-label', isLoading ? t('refresh.ariaLoading') : t('refresh.aria'));
    ui.refreshButton.title = t('refresh.aria');
    ui.refreshLabel.textContent = isLoading ? t('refresh.loading') : t('refresh');
  }

  function updateLanguageButton() {
    const showEnglish = currentLanguage === 'zh';
    ui.langLabel.textContent = showEnglish ? 'EN' : '中文';
    ui.langLabel.lang = showEnglish ? 'en' : 'zh-CN';
    const label = showEnglish ? t('lang.ariaEn') : t('lang.ariaZh');
    ui.langButton.setAttribute('aria-label', label);
    ui.langButton.title = label;
  }

  function showToast(text) {
    window.clearTimeout(toastTimer);
    ui.toast.textContent = text;
    ui.toast.classList.add('is-visible');
    toastTimer = window.setTimeout(() => {
      ui.toast.classList.remove('is-visible');
    }, 2800);
  }

  async function loadWeather(options = {}) {
    if (loadingWeather) return;
    loadingWeather = true;
    lastAttemptAt = Date.now();
    setStatus('loading', options.manual ? t('status.loadingManual') : t('status.loading'));
    updateRefreshButton(true);

    let results;
    try {
      results = await Promise.allSettled(CITIES.map((city) => requestCityWeatherWithRetry(city)));
    } catch (error) {
      results = CITIES.map(() => ({ status: 'rejected', reason: error }));
    } finally {
      loadingWeather = false;
    }

    const finishedAt = Date.now();
    let live = 0;
    let failed = 0;

    results.forEach((result, index) => {
      const city = CITIES[index];
      if (result.status === 'fulfilled') {
        weatherState.set(city.id, { data: result.value, status: 'live', fetchedAt: finishedAt });
        live += 1;
      } else {
        failed += 1;
        const previous = weatherState.get(city.id);
        if (previous?.data) {
          previous.status = 'stale';
        } else {
          weatherState.set(city.id, { data: null, status: 'error', fetchedAt: 0 });
        }
        if (options.manual) console.warn(`[寰时] ${city.zh} 天气获取失败：`, result.reason?.message || result.reason);
      }
    });

    if (live > 0) lastLiveAt = finishedAt;
    updateRefreshButton(false);
    renderWeatherForAll(new Date());
    renderWeatherStatus();
    saveWeatherCache();

    if (options.manual) {
      if (live === CITIES.length) {
        showToast(t('toast.allLive'));
      } else if (live > 0) {
        const failedEntries = CITIES
          .map((city) => weatherState.get(city.id))
          .filter((entry) => entry && entry.status !== 'live');
        const keptCache = failedEntries.filter((entry) => entry.data).length;
        const missing = failedEntries.length - keptCache;
        if (keptCache > 0 && missing > 0) {
          showToast(t('toast.partialBoth', { live, cached: keptCache, missing }));
        } else if (keptCache > 0) {
          showToast(t('toast.partialCached', { live, cached: keptCache }));
        } else {
          showToast(t('toast.partialMissing', { live, missing }));
        }
      } else {
        const hasCache = [...weatherState.values()].some((entry) => entry.data);
        showToast(hasCache ? t('toast.failedCached') : t('toast.failedNone'));
      }
    }

    return { live, failed };
  }

  /* ------------------------------------------------------------------------
   * 7. 建卡与渲染
   * ---------------------------------------------------------------------- */

  function mulberry32(seed) {
    let value = seed >>> 0;
    return () => {
      value += 0x6d2b79f5;
      let t = value;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function createStars(seed) {
    const random = mulberry32(seed * 2654435761 + 1);
    let html = '';
    for (let i = 0; i < 16; i += 1) {
      const x = (random() * 100).toFixed(2);
      const y = (random() * 76).toFixed(2);
      const size = (0.7 + random() * 1.6).toFixed(2);
      const alpha = (0.2 + random() * 0.55).toFixed(2);
      const duration = (2.8 + random() * 4.2).toFixed(2);
      const delay = (-random() * 5).toFixed(2);
      html += `<i class="star" style="--x:${x}%;--y:${y}%;--size:${size}px;--alpha:${alpha};--dur:${duration}s;--delay:${delay}s"></i>`;
    }
    return html;
  }

  function buildCityCard(city, index) {
    const article = document.createElement('article');
    article.className = 'city-card';
    article.dataset.city = city.id;
    article.dataset.phase = 'night';
    article.dataset.weather = 'loading';
    article.style.setProperty('--order', String(index));
    article.setAttribute('aria-labelledby', `city-${city.id}-name`);

    // 城市与标签均来自上方静态配置，动态天气只通过 textContent 写入
    article.innerHTML = `
      <div class="city-card__stars" aria-hidden="true">${createStars(index + 1)}</div>
      <img class="city-card__landmark" src="${city.landmark.src}" alt="" draggable="false" style="--lm-w:${city.landmark.w};--lm-h:${city.landmark.h};--lm-right:${city.landmark.right};--lm-bottom:${city.landmark.bottom};--lm-pos:${city.landmark.pos};--lm-fit:${city.landmark.fit || 'cover'};">
      <header class="city-card__head">
        <div class="city-card__identity">
          <span class="city-card__index" aria-hidden="true">${pad(index + 1)}</span>
          <div>
            <h3 class="city-card__name" id="city-${city.id}-name"><span data-city-primary lang="zh-CN">${city.zh}</span><span class="city-card__en" data-city-secondary lang="en">${city.en}</span></h3>
            <p class="city-card__sub">
              <span data-country>${city.countryZh}</span>
              <span class="city-card__dot" aria-hidden="true">·</span>
              <span class="city-card__phase" data-phase-label>${t('phase.night')}</span>
              <span class="city-card__dot" aria-hidden="true">·</span>
              <span data-offset>UTC+00:00</span>
            </p>
          </div>
        </div>
        <svg class="weather-icon" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
          <use href="#w-partly-night"></use>
        </svg>
      </header>

      <div class="city-card__clock" aria-label="当地时间" data-i18n-aria="clock.aria">
        <span data-hm>--:--</span><span class="city-card__seconds" data-seconds>:--</span>
      </div>
      <p class="city-card__date">
        <span data-date>—</span>
        <span class="date-dot" aria-hidden="true">·</span>
        <span data-weekday>—</span>
        <span class="date-badge" data-date-badge data-i18n-title="badge.title" hidden></span>
      </p>

      <div class="city-card__rule" aria-hidden="true"></div>

      <div class="city-card__weather">
        <div class="weather__main">
          <div class="weather__temp" data-temp>--°</div>
          <div class="weather__copy">
            <p class="weather__desc" data-desc>${t('weather.loading')}</p>
            <p class="weather__feels" data-feels>${t('weather.feels', { temp: '--°' })}</p>
          </div>
        </div>
        <div class="weather__range" aria-label="今日最高与最低气温" data-i18n-aria="range.aria">
          <span class="range__item"><span class="range__label" data-i18n="weather.high">最高</span><span data-high>--°</span></span>
          <span class="range__item"><span class="range__label" data-i18n="weather.low">最低</span><span data-low>--°</span></span>
        </div>
      </div>

      <div class="sunpath" role="img" aria-label="">
        <div class="sunpath__end">
          <span class="sunpath__label" data-start-label></span>
          <span class="sunpath__time" data-start-time>--:--</span>
        </div>
        <div class="sunpath__track">
          <svg class="sunpath__svg" viewBox="0 0 160 42" aria-hidden="true" focusable="false">
            <path class="sunpath__horizon" d="M1 36H159"/>
            <path class="sunpath__base" d="M6 36Q80-2 154 36"/>
            <path class="sunpath__fill" data-sun-fill d="M6 36Q80-2 154 36" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>
            <circle class="sunpath__halo" data-sun-halo cx="6" cy="36" r="8.5"/>
            <circle class="sunpath__marker" data-sun-marker cx="6" cy="36" r="4.2"/>
          </svg>
        </div>
        <div class="sunpath__end sunpath__end--right">
          <span class="sunpath__label" data-end-label></span>
          <span class="sunpath__time" data-end-time>--:--</span>
        </div>
      </div>

      <ul class="city-card__metrics" aria-label="天气指标" data-i18n-aria="metric.aria">
        <li class="metric"><span class="metric__label" data-i18n="metric.wind">风速</span><span class="metric__value" data-wind>--</span></li>
        <li class="metric"><span class="metric__label" data-i18n="metric.humidity">湿度</span><span class="metric__value" data-humidity>--</span></li>
        <li class="metric"><span class="metric__label" data-i18n="metric.pop">降水概率</span><span class="metric__value" data-pop>--</span></li>
      </ul>
    `;

    const query = (selector) => article.querySelector(selector);
    const view = {
      root: article,
      primaryName: query('[data-city-primary]'),
      secondaryName: query('[data-city-secondary]'),
      country: query('[data-country]'),
      phaseLabel: query('[data-phase-label]'),
      offset: query('[data-offset]'),
      hm: query('[data-hm]'),
      seconds: query('[data-seconds]'),
      date: query('[data-date]'),
      weekday: query('[data-weekday]'),
      badge: query('[data-date-badge]'),
      iconUse: query('.weather-icon use'),
      temp: query('[data-temp]'),
      desc: query('[data-desc]'),
      feels: query('[data-feels]'),
      high: query('[data-high]'),
      low: query('[data-low]'),
      sunpath: query('.sunpath'),
      sunFill: query('[data-sun-fill]'),
      sunHalo: query('[data-sun-halo]'),
      sunMarker: query('[data-sun-marker]'),
      startLabel: query('[data-start-label]'),
      startTime: query('[data-start-time]'),
      endLabel: query('[data-end-label]'),
      endTime: query('[data-end-time]'),
      wind: query('[data-wind]'),
      humidity: query('[data-humidity]'),
      pop: query('[data-pop]'),
      currentIcon: '',
    };
    views.set(city.id, view);
    return article;
  }

  function buildCityCards() {
    const fragment = document.createDocumentFragment();
    CITIES.forEach((city, index) => {
      fragment.appendChild(buildCityCard(city, index));
    });
    ui.cityGrid.appendChild(fragment);
    ui.cityGrid.setAttribute('aria-busy', 'false');
  }

  function getDayInfo(data, parts) {
    const key = `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`;
    let index = data.days.findIndex((day) => day.date === key);

    if (index === -1) {
      // 刚跨过午夜而天气尚未刷新时，取离今天最近的一天，避免空白
      const target = Date.UTC(parts.year, parts.month - 1, parts.day);
      let best = Infinity;
      data.days.forEach((day, dayIndex) => {
        const candidate = Date.parse(`${day.date}T00:00:00Z`);
        if (Number.isFinite(candidate)) {
          const distance = Math.abs(candidate - target);
          if (distance < best) {
            best = distance;
            index = dayIndex;
          }
        }
      });
    }

    if (index < 0) return null;
    return {
      today: data.days[index],
      yesterday: index > 0 ? data.days[index - 1] : null,
      tomorrow: index + 1 < data.days.length ? data.days[index + 1] : null,
    };
  }

  function renderSunPath(view, sunPath) {
    const sunriseLabel = t('sun.sunrise');
    const sunsetLabel = t('sun.sunset');

    if (!sunPath) {
      view.sunpath.dataset.mode = 'day';
      view.sunpath.setAttribute('aria-label', t('sun.unavailable'));
      view.startLabel.textContent = sunriseLabel;
      view.endLabel.textContent = sunsetLabel;
      view.startTime.textContent = '--:--';
      view.endTime.textContent = '--:--';
      view.sunFill.setAttribute('stroke-dashoffset', '100');
      view.sunMarker.setAttribute('cx', '6');
      view.sunMarker.setAttribute('cy', '36');
      view.sunHalo.setAttribute('cx', '6');
      view.sunHalo.setAttribute('cy', '36');
      return;
    }

    const progress = sunPath.progress;
    const x = 6 + 148 * progress;
    // 二次贝塞尔曲线 M6,36 Q80,-2 154,36 在参数 t 处的坐标
    const y = 36 - 76 * progress * (1 - progress);
    const percent = Math.round(progress * 100);
    const isDay = sunPath.mode === 'day';

    view.sunpath.dataset.mode = sunPath.mode;
    view.startLabel.textContent = isDay ? sunriseLabel : sunsetLabel;
    view.endLabel.textContent = isDay ? sunsetLabel : sunriseLabel;
    view.startTime.textContent = sunPath.startTime;
    view.endTime.textContent = sunPath.endTime;
    view.sunFill.setAttribute('stroke-dashoffset', String(100 - progress * 100));
    view.sunMarker.setAttribute('cx', x.toFixed(2));
    view.sunMarker.setAttribute('cy', y.toFixed(2));
    view.sunHalo.setAttribute('cx', x.toFixed(2));
    view.sunHalo.setAttribute('cy', y.toFixed(2));

    view.sunpath.setAttribute(
      'aria-label',
      isDay
        ? t('sun.day', { rise: sunPath.startTime, set: sunPath.endTime, percent })
        : t('sun.night', { set: sunPath.startTime, rise: sunPath.endTime, percent })
    );
  }

  function renderCity(city, now, localParts) {
    const view = views.get(city.id);
    if (!view) return;

    const parts = getZonedParts(now, city.tz);
    const isZh = currentLanguage === 'zh';
    view.primaryName.textContent = isZh ? city.zh : city.en;
    view.primaryName.lang = isZh ? 'zh-CN' : 'en';
    view.secondaryName.textContent = isZh ? city.en : '';
    view.secondaryName.hidden = !isZh;
    view.country.textContent = isZh ? city.countryZh : city.countryEn;
    view.hm.textContent = `${pad(parts.hour)}:${pad(parts.minute)}`;
    view.seconds.textContent = `:${pad(parts.second)}`;
    view.date.textContent = formatCardDate(parts);
    view.weekday.textContent = formatCardWeekday(parts);
    view.offset.textContent = getOffsetLabel(city.tz, now);

    const diff = civilDayNumber(parts) - civilDayNumber(localParts);
    const badgeText = relativeDayLabel(diff);
    view.badge.hidden = badgeText === '';
    if (badgeText) view.badge.textContent = badgeText;

    const entry = weatherState.get(city.id);
    const data = entry?.data || null;
    const dayInfo = data ? getDayInfo(data, parts) : null;
    const nowMinutes = parts.hour * 60 + parts.minute + parts.second / 60;
    const sunrise = parseMinutes(dayInfo?.today?.sunrise);
    const sunset = parseMinutes(dayInfo?.today?.sunset);
    const phase = dayInfo ? phaseFromSun(nowMinutes, sunrise, sunset) : approximatePhase(parts.hour);

    view.root.dataset.phase = phase;
    view.phaseLabel.textContent = t(`phase.${phase}`);

    const isDay = phase !== 'night';
    const meta = data ? weatherMeta(data.code) : { icon: 'partly' };
    const iconId = weatherIconId(meta, isDay);
    if (iconId !== view.currentIcon) {
      view.iconUse.setAttribute('href', `#${iconId}`);
      view.currentIcon = iconId;
    }

    if (data && dayInfo) {
      renderSunPath(view, computeSunPath(nowMinutes, dayInfo));
      if (dayInfo.today) {
        view.high.textContent = formatTemp(dayInfo.today.max);
        view.low.textContent = formatTemp(dayInfo.today.min);
        view.pop.textContent = dayInfo.today.pop === null ? '—' : `${Math.round(dayInfo.today.pop)}%`;
      }
    } else {
      renderSunPath(view, null);
    }
  }

  function renderLocal(now) {
    const parts = getZonedParts(now, localTimezone);
    ui.localHm.textContent = `${pad(parts.hour)}:${pad(parts.minute)}`;
    ui.localSec.textContent = `:${pad(parts.second)}`;
    ui.localDate.textContent = formatLocalDate(parts);
    ui.localZone.textContent = getOffsetLabel(localTimezone, now);
    ui.localMoment.textContent = localMomentLabel(parts.hour);
    ui.utcTime.textContent = now.toISOString().slice(11, 19);
    return parts;
  }

  function tick() {
    const now = new Date();
    const localParts = renderLocal(now);
    for (const city of CITIES) renderCity(city, now, localParts);
  }

  function scheduleNextTick() {
    const delay = 1000 - (Date.now() % 1000) + 12;
    clockTimer = window.setTimeout(() => {
      tick();
      scheduleNextTick();
    }, delay);
  }

  function renderWeather(city, now) {
    const view = views.get(city.id);
    if (!view) return;
    const entry = weatherState.get(city.id);
    const data = entry?.data || null;

    if (!data) {
      const errored = entry?.status === 'error';
      view.root.dataset.weather = errored ? 'error' : 'loading';
      view.temp.textContent = '--°';
      view.desc.textContent = errored ? t('weather.error') : t('weather.loading');
      view.feels.textContent = errored ? t('weather.retry') : t('weather.feels', { temp: '--°' });
      view.high.textContent = '--°';
      view.low.textContent = '--°';
      view.wind.textContent = '--';
      view.humidity.textContent = '--';
      view.pop.textContent = '--';
      return;
    }

    view.root.dataset.weather = entry.status === 'live' ? 'live' : 'stale';
    view.temp.textContent = formatTemp(data.temp);
    const meta = weatherMeta(data.code);
    view.desc.textContent = meta.labels[currentLanguage] || meta.labels.zh;
    view.feels.textContent = t('weather.feels', { temp: formatTemp(data.feels) });
    view.wind.textContent = data.wind === null ? '—' : `${Math.round(data.wind)} km/h`;
    view.humidity.textContent = data.humidity === null ? '—' : `${Math.round(data.humidity)}%`;

    const parts = getZonedParts(now, city.tz);
    const dayInfo = getDayInfo(data, parts);
    if (dayInfo?.today) {
      view.high.textContent = formatTemp(dayInfo.today.max);
      view.low.textContent = formatTemp(dayInfo.today.min);
      view.pop.textContent = dayInfo.today.pop === null ? '—' : `${Math.round(dayInfo.today.pop)}%`;
    }
  }

  function renderWeatherForAll(now) {
    for (const city of CITIES) renderWeather(city, now);
    tick();
  }

  function applyStaticTranslations() {
    for (const element of document.querySelectorAll('[data-i18n]')) {
      element.textContent = t(element.dataset.i18n);
    }
    for (const element of document.querySelectorAll('[data-i18n-aria]')) {
      element.setAttribute('aria-label', t(element.dataset.i18nAria));
    }
    for (const element of document.querySelectorAll('[data-i18n-title]')) {
      element.title = t(element.dataset.i18nTitle);
    }
  }

  function applyLanguage() {
    document.documentElement.lang = currentLanguage === 'en' ? 'en' : 'zh-CN';
    document.title = t('meta.title');
    if (ui.metaDescription) ui.metaDescription.setAttribute('content', t('meta.description'));
    applyStaticTranslations();
    updateLanguageButton();
    updateRefreshButton(loadingWeather);
    renderWeatherForAll(new Date());
    renderWeatherStatus();
    if (loadingWeather || lastAttemptAt === 0) {
      setStatus('loading', t('status.loading'));
    }
  }

  function toggleLanguage() {
    currentLanguage = currentLanguage === 'zh' ? 'en' : 'zh';
    try {
      localStorage.setItem(LANG_KEY, currentLanguage);
    } catch {
      // 无法写入本地存储时，本次会话内仍然可以正常切换
    }
    applyLanguage();
    showToast(t('lang.switched'));
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch((error) => {
        console.warn('[寰时] Service Worker 注册失败：', error);
      });
    });
  }

  /* ------------------------------------------------------------------------
   * 8. 启动与自动刷新
   * ---------------------------------------------------------------------- */

  function init() {
    currentLanguage = loadSavedLanguage();
    buildCityCards();
    restoreWeatherCache();
    applyLanguage();
    scheduleNextTick();

    ui.refreshButton.addEventListener('click', () => {
      loadWeather({ manual: true });
    });

    ui.langButton.addEventListener('click', toggleLanguage);

    // 每十分钟自动刷新一次天气；页面不可见时跳过，回到前台再补
    window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadWeather();
      }
    }, REFRESH_INTERVAL_MS);

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      tick();
      if (!loadingWeather && Date.now() - lastAttemptAt > REFRESH_INTERVAL_MS) {
        loadWeather();
      }
    });

    window.addEventListener('online', () => {
      if (!loadingWeather && Date.now() - lastAttemptAt > 60000) loadWeather();
    });

    window.addEventListener('beforeunload', () => {
      window.clearTimeout(clockTimer);
    });

    registerServiceWorker();
    loadWeather();
  }

  init();
})();
