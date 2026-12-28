import { useEffect, useRef, useState } from "react";
import type { Lang, TFunc } from "./i18n";
import { LANGS } from "./i18n";

export const PANDA_SPRITES = {
  deadpan_closed: "/panda-expressions/deadpan_closed.png",
  stare_deadpan: "/panda-expressions/stare_deadpan.png",
  talk_tiny_o: "/panda-expressions/talk_tiny_o.png",
  talk_small_o: "/panda-expressions/talk_small_o.png",
  talk_o: "/panda-expressions/talk_o.png",
  open_wide: "/panda-expressions/open_wide.png",
  smirk: "/panda-expressions/smirk.png",
  smile: "/panda-expressions/smile.png",
  frown: "/panda-expressions/frown.png",
  swear_bleep: "/panda-expressions/swear_bleep.png",
  squiggle_bleep: "/panda-expressions/squiggle_bleep.png",
  tongue: "/panda-expressions/tongue.png",
  drool: "/panda-expressions/drool.png",
} as const;

export type PandaSprite = keyof typeof PANDA_SPRITES;

const CORE_SPRITES: PandaSprite[] = [
  "deadpan_closed",
  "talk_tiny_o",
  "talk_small_o",
  "talk_o",
  "open_wide",
  "smirk",
  "smile",
];

const MOUTHS: PandaSprite[] = ["talk_tiny_o", "talk_small_o", "talk_o", "open_wide"];
const MUTE_KEY = "ab_panda_muted";

function readMuted() {
  try {
    return window.localStorage.getItem(MUTE_KEY) === "true";
  } catch {
    return false;
  }
}

function writeMuted(muted: boolean) {
  try {
    window.localStorage.setItem(MUTE_KEY, muted ? "true" : "false");
  } catch {
    /* ignore */
  }
}

function speechSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
}

function pickVoice(lang: Lang) {
  if (!speechSupported()) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (!voices.length) return null;
  const htmlLang = (LANGS.find((item) => item.id === lang)?.htmlLang || lang).toLowerCase();
  const prefix = htmlLang.split("-")[0];
  return (
    voices.find((voice) => voice.lang.toLowerCase() === htmlLang) ||
    voices.find((voice) => voice.lang.toLowerCase().startsWith(prefix)) ||
    voices.find((voice) => voice.lang.toLowerCase().startsWith("en")) ||
    voices[0] ||
    null
  );
}

export function stopPandaSpeech() {
  try {
    if (speechSupported()) window.speechSynthesis.cancel();
  } catch {
    /* ignore */
  }
}

export default function TalkingPanda({
  pitch,
  lang,
  t,
  autoSpeak,
  speakKey,
}: {
  pitch: string;
  lang: Lang;
  t: TFunc;
  autoSpeak: boolean;
  speakKey: string;
}) {
  const [sprite, setSprite] = useState<PandaSprite>("deadpan_closed");
  const [muted, setMuted] = useState(() => (typeof window === "undefined" ? false : readMuted()));
  const [caption, setCaption] = useState(pitch);
  const mouthIndex = useRef(0);
  const fallbackTimer = useRef<number>(0);
  const endTimer = useRef<number>(0);
  const speaking = useRef(false);

  useEffect(() => {
    setMuted(readMuted());
    for (const name of CORE_SPRITES) {
      const image = new Image();
      image.src = PANDA_SPRITES[name];
    }
  }, []);

  function clearTimers() {
    if (fallbackTimer.current) window.clearInterval(fallbackTimer.current);
    if (endTimer.current) window.clearTimeout(endTimer.current);
    fallbackTimer.current = 0;
    endTimer.current = 0;
  }

  function rest() {
    speaking.current = false;
    clearTimers();
    setSprite("deadpan_closed");
  }

  function advanceMouth() {
    mouthIndex.current = (mouthIndex.current + 1) % MOUTHS.length;
    setSprite(MOUTHS[mouthIndex.current]);
  }

  function finishTalk() {
    speaking.current = false;
    clearTimers();
    setSprite("smirk");
    endTimer.current = window.setTimeout(() => {
      setSprite("smile");
      endTimer.current = window.setTimeout(() => setSprite("deadpan_closed"), 280);
    }, 220);
  }

  function talkFor(ms: number) {
    clearTimers();
    speaking.current = true;
    mouthIndex.current = 0;
    setSprite("talk_tiny_o");
    fallbackTimer.current = window.setInterval(() => {
      if (speaking.current) advanceMouth();
    }, 140);
    endTimer.current = window.setTimeout(() => finishTalk(), ms);
  }

  function speakNow() {
    setCaption(pitch);
    if (readMuted()) {
      rest();
      return;
    }
    const duration = Math.min(6500, Math.max(3800, pitch.length * 55));
    if (!speechSupported()) {
      talkFor(duration);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(pitch);
      utterance.rate = 1.05;
      utterance.pitch = 1;
      const htmlLang = LANGS.find((item) => item.id === lang)?.htmlLang || "en";
      utterance.lang = htmlLang;
      const voice = pickVoice(lang);
      if (voice) utterance.voice = voice;
      speaking.current = true;
      mouthIndex.current = 0;
      setSprite("talk_tiny_o");
      let sawBoundary = false;
      let started = false;
      utterance.onstart = () => {
        started = true;
      };
      utterance.onboundary = () => {
        sawBoundary = true;
        if (speaking.current) advanceMouth();
      };
      utterance.onend = () => finishTalk();
      utterance.onerror = () => {
        if (!started) talkFor(duration);
        else rest();
      };
      fallbackTimer.current = window.setInterval(() => {
        if (!speaking.current) return;
        if (!sawBoundary) advanceMouth();
      }, 140);
      window.speechSynthesis.speak(utterance);
      window.setTimeout(() => {
        if (!started && speaking.current && !window.speechSynthesis.speaking) talkFor(duration);
      }, 280);
    } catch {
      talkFor(duration);
    }
  }

  useEffect(() => {
    setCaption(pitch);
    stopPandaSpeech();
    rest();
    if (autoSpeak) speakNow();
    return () => {
      stopPandaSpeech();
      clearTimers();
    };
    // speakKey covers project switches; pitch/lang changes should restart too.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speakKey, pitch, lang, autoSpeak]);

  useEffect(() => {
    if (!speechSupported()) return;
    const onVoices = () => undefined;
    window.speechSynthesis.addEventListener("voiceschanged", onVoices);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", onVoices);
  }, []);

  function toggleMute() {
    const next = !muted;
    setMuted(next);
    writeMuted(next);
    if (next) {
      stopPandaSpeech();
      rest();
    } else {
      speakNow();
    }
  }

  return (
    <div className="panda-talk" data-panda-sprite={sprite}>
      <img
        className="panda-talk-avatar"
        src={PANDA_SPRITES[sprite]}
        alt=""
        width={72}
        height={72}
      />
      <div className="panda-talk-copy">
        <p className="panda-talk-caption">{caption}</p>
        <div className="panda-talk-controls">
          <button type="button" className="panda-pill" onClick={toggleMute}>
            {muted ? t("pandaUnmute") : t("pandaMute")}
          </button>
          <button
            type="button"
            className="panda-pill"
            onClick={() => {
              if (muted) return;
              speakNow();
            }}
          >
            {t("pandaReplay")}
          </button>
        </div>
      </div>
    </div>
  );
}
