/**
 * Интеграция с Яндекс.Games SDK (v2) согласно требованиям площадки:
 * https://yandex.ru/dev/games/doc/ru/concepts/requirements
 *
 * Что реализовано по требованиям:
 *  - 1.1 / 1.19.1 — SDK динамически подключается и инициализируется по документации;
 *  - 1.19.2 — вызов LoadingAPI.ready() когда игра готова к игре;
 *  - 1.19.3 — GameplayAPI.start()/stop() вокруг игрового процесса;
 *  - 1.19.4 / 1.3 — обработка событий game_api_pause / game_api_resume (пауза звука);
 *  - 1.12 / 4.7 — межстраничная (fullscreen) реклама с паузой звука и геймплея;
 *  - монетизация: rewarded-видео и sticky-баннер (4.6.1);
 *  - 1.2 / 1.2.2 — прогресс сохраняется и для гостя (getPlayer со scopes:false),
 *    с резервом в localStorage, чтобы обновление страницы не сбрасывало данные (1.9).
 *
 * Если игра запущена вне площадки Яндекса, все методы работают как заглушки.
 */

export type PlayerProgress = {
  coins: number;
  crystals: number;
  unlockedLevels: string[]; // id пройденных/открытых уровней
  language: string;
  powerLevel: number;       // уровень улучшения силы (урона)
  healthLevel: number;      // уровень улучшения здоровья
  ownedSkins: string[];     // купленные/доступные скины
  activeSkin: string;       // активный скин
  name: string;             // имя игрока (профиль)
};

const STORAGE_KEY = "tung_sahur_progress_v11_test";
const SDK_SRC = "https://yandex.ru/games/sdk/v2";

// ВРЕМЕННО: отключает загрузку и инициализацию Яндекс SDK, чтобы играть локально
// без ожидания скрипта площадки. Перед публикацией вернуть в false!
const DISABLE_YANDEX_SDK = true;

const DEFAULT_PROGRESS: PlayerProgress = {
  // ВРЕМЕННО: всё открыто для теста. Перед публикацией вернуть к обычным значениям
  // (coins:0, crystals:0, unlockedLevels:["act1-2"], ownedSkins:["neon"]).
  coins: 9999,
  crystals: 9999,
  unlockedLevels: ["act1-pvp", "act1-2", "act1-3", "act1-4", "act1-5", "act2-1", "act2-2", "act2-boss"],
  language: "ru",
  powerLevel: 0,
  healthLevel: 0,
  ownedSkins: ["neon", "inferno", "frost", "void", "gold", "brevno", "lionrabbit", "pigeon", "crocplane"],
  activeSkin: "neon",
  name: "Воин",
};

// Реальный объект SDK (window.YaGames), если игра запущена на площадке Яндекса.
let ysdk: any = null;
let ready = false;
let player: any = null;
let banner = false; // показан ли sticky-баннер

// Внешние подписчики на события паузы/возобновления (звук, физика боя).
type PauseListener = (paused: boolean) => void;
const pauseListeners = new Set<PauseListener>();

/** Подписка на события паузы SDK (game_api_pause/resume, реклама). */
export function onPause(cb: PauseListener): () => void {
  pauseListeners.add(cb);
  return () => pauseListeners.delete(cb);
}
function emitPause(paused: boolean) {
  pauseListeners.forEach((cb) => {
    try {
      cb(paused);
    } catch {
      /* ignore */
    }
  });
}

/** Динамическая загрузка скрипта SDK (index.html недоступен в окружении). */
function loadSdkScript(): Promise<void> {
  return new Promise((resolve) => {
    // @ts-ignore
    if (typeof YaGames !== "undefined") return resolve();
    const s = document.createElement("script");
    s.src = SDK_SRC;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => resolve(); // вне площадки — работаем в режиме заглушки
    document.head.appendChild(s);
  });
}

/** Определить язык окружения. */
function detectLanguage(): string {
  try {
    if (ysdk?.environment?.i18n?.lang) return ysdk.environment.i18n.lang;
  } catch {
    /* ignore */
  }
  return navigator.language?.slice(0, 2) || "ru";
}

/** Инициализация SDK по документации Яндекса (1.19.1). */
export async function initSDK(): Promise<void> {
  if (DISABLE_YANDEX_SDK) {
    console.info("[YSDK] отключён (DISABLE_YANDEX_SDK) — режим заглушки");
    ready = true;
    return;
  }
  try {
    await loadSdkScript();
    // @ts-ignore — YaGames присутствует только на площадке Яндекса.
    if (typeof YaGames !== "undefined") {
      // @ts-ignore
      ysdk = await YaGames.init();

      // 1.19.4 / 1.3 — системные события паузы/возобновления игры.
      ysdk?.on?.("game_api_pause", () => emitPause(true));
      ysdk?.on?.("game_api_resume", () => emitPause(false));

      // 1.2.2 — получаем игрока даже без авторизации (гость), чтобы сохранять прогресс.
      try {
        player = await ysdk.getPlayer({ scopes: false });
      } catch {
        player = null;
      }
    }
  } catch (e) {
    console.warn("[YSDK] init failed, работаем в режиме заглушки", e);
  }
  ready = true;
}

/** Сигнал Game Ready — игра загрузилась и готова к показу (1.19.2). */
export function gameReady(): void {
  try {
    ysdk?.features?.LoadingAPI?.ready?.();
  } catch {
    /* ignore */
  }
  console.info("[YSDK] LoadingAPI.ready()");
}

/** Сигнал начала игрового процесса (1.19.3). */
export function gameplayStart(): void {
  try {
    ysdk?.features?.GameplayAPI?.start?.();
  } catch {
    /* ignore */
  }
}

/** Сигнал паузы/остановки игрового процесса (1.19.3). */
export function gameplayStop(): void {
  try {
    ysdk?.features?.GameplayAPI?.stop?.();
  } catch {
    /* ignore */
  }
}

export function getLanguage(): string {
  return detectLanguage();
}

/** Загрузка прогресса игрока (Player data). Резерв — localStorage (1.9). */
export async function loadProgress(): Promise<PlayerProgress> {
  try {
    if (player) {
      const data = await player.getData();
      if (data && data.progress) return { ...DEFAULT_PROGRESS, ...data.progress };
    }
  } catch {
    /* ignore — падаем в localStorage */
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_PROGRESS, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return { ...DEFAULT_PROGRESS };
}

/** Сохранение прогресса игрока — сразу после действия (1.9). */
export async function saveProgress(progress: PlayerProgress): Promise<void> {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    /* ignore */
  }
  try {
    await player?.setData?.({ progress }, true);
  } catch {
    /* ignore */
  }
}

/**
 * Хелпер: гарантирует, что завершающая функция сработает ровно один раз,
 * даже если SDK вызовет несколько колбэков (onError + onClose) или ни одного.
 * Возвращает саму функцию завершения + сброс страховочного таймера.
 */
function settleOnce(finish: () => void, timeoutMs = 8000) {
  let done = false;
  const timer = setTimeout(() => run(), timeoutMs); // фолбэк от зависания
  function run() {
    if (done) return;
    done = true;
    clearTimeout(timer);
    finish();
  }
  return run;
}

/**
 * Межстраничная (fullscreen / interstitial) реклама (1.12, 4.7).
 * На время показа глушим звук и ставим геймплей на паузу через emitPause.
 */
export function showFullscreenAd(onDone?: () => void): void {
  if (ysdk?.adv?.showFullscreenAdv) {
    // Завершаем ровно один раз: снимаем паузу и дёргаем onDone.
    const settle = settleOnce(() => {
      emitPause(false);
      onDone?.();
    });
    ysdk.adv.showFullscreenAdv({
      callbacks: {
        onOpen: () => emitPause(true),
        onClose: () => settle(),
        onError: () => settle(),
      },
    });
    return;
  }
  // Заглушка вне площадки.
  onDone?.();
}

/**
 * Реклама за вознаграждение (rewarded video).
 * onOpen — реклама открылась (глушим звук), onClose — закрылась.
 */
export function showRewardedAd(cb: {
  onOpen?: () => void;
  onClose?: (rewarded: boolean) => void;
}): void {
  if (ysdk?.adv?.showRewardedVideo) {
    let rewarded = false;
    // Завершаем ровно один раз (защита от двойного onError+onClose и от зависания).
    const settle = settleOnce(() => {
      emitPause(false);
      cb.onClose?.(rewarded);
    });
    ysdk.adv.showRewardedVideo({
      callbacks: {
        onOpen: () => {
          emitPause(true);
          cb.onOpen?.();
        },
        onRewarded: () => {
          rewarded = true;
        },
        onClose: () => settle(),
        onError: () => settle(),
      },
    });
    return;
  }
  // Заглушка: имитируем показ рекламы 1.2с.
  cb.onOpen?.();
  setTimeout(() => cb.onClose?.(true), 1200);
}

/** Показать sticky-баннер (единственный разрешённый доп. блок, 4.6.1). */
export async function showStickyBanner(): Promise<void> {
  if (banner) return;
  try {
    await ysdk?.adv?.showBannerAdv?.();
    banner = true;
  } catch {
    /* ignore */
  }
}

/** Скрыть sticky-баннер. */
export async function hideStickyBanner(): Promise<void> {
  if (!banner) return;
  try {
    await ysdk?.adv?.hideBannerAdv?.();
    banner = false;
  } catch {
    /* ignore */
  }
}

export function isReady(): boolean {
  return ready;
}
