import { existsSync } from "node:fs";
import { join } from "node:path";
import chats from "@/content/bot-chats.json";
import type { Bot } from "@/content/showcase";
import type { getTranslator, Locale } from "@/lib/i18n";
import { asset } from "@/lib/site";

/** One message: `me` is the visitor; `t` is the bot's own text (Telegram HTML), `kb` its buttons; video has sound, `loop` is a silent clip. */
interface Msg { me?: number; t?: string; kb?: string[][]; img?: string; play?: number; video?: string; loop?: string }
const CHATS = chats as unknown as Record<string, Record<string, Msg[]>>;
/** Films with a voice or music get a sound button. */
const LOUD = /^(xray-|mp3)/;
const DIR = "/demo/bots/";
const has = (file: string) => existsSync(join(process.cwd(), "public", DIR, file));

function Film({ file, label }: { file: string; label: string }) {
  const poster = file.replace(".mp4", ".webp");
  return (
    <div className="film" data-film>
      {has(poster) && <img src={asset(DIR + poster)} alt="" loading="lazy" decoding="async" />}
      <video src={asset(DIR + file)} muted loop playsInline preload="none" />
      {LOUD.test(file) && (
        <button type="button" className="snd" data-snd aria-pressed="false">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" /><path className="on" d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11" /><path className="off" d="m15.500 9.500 5 5m0-5-5 5" /></svg>
          {label}
        </button>
      )}
    </div>
  );
}

/** The screen of an iPhone with the bot at work: the bot's film, a screen of its mini app, or its chat. Everything shown is a demo.
 *  Pictures and texts are taken from the bots themselves by hand (docs/JOURNAL.md, 24.12.2026). */
export function BotPhone({ b, t, locale }: { b: Bot; t: ReturnType<typeof getTranslator>; locale: Locale }) {
  const chat = CHATS[locale]?.[b.id] ?? CHATS.en[b.id];
  const shot = [`${b.id}-${locale}.webp`, `${b.id}-en.webp`].find(has);
  if (!chat && !shot) return null;
  return (
    <>
      <div className="phone">
        {chat ? (
          <div className="chat">
            <div className="chat-top"><img src={asset(b.img)} alt="" width={28} height={28} loading="lazy" /><span dir="ltr">{b.name}</span></div>
            <div className="chat-body">
              {chat.map((m, i) => (
                <div key={i} className={m.me ? "bub me" : "bub"} style={{ "--n": i } as React.CSSProperties}>
                  {(m.video ?? m.loop) && <Film file={(m.video ?? m.loop)!} label={t("btn.sound")} />}
                  {m.img && <span className={m.play ? "pic play" : "pic"}><img src={asset(DIR + m.img)} alt="" loading="lazy" /></span>}
                  {m.t && <div className="txt" dir="auto" dangerouslySetInnerHTML={{ __html: m.t }} />}
                  {m.kb?.map((row, r) => <div key={r} className="keys">{row.map((k) => <span key={k}>{k}</span>)}</div>)}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <img className="shot" src={asset(DIR + shot)} alt={b.name} width={546} height={1092} loading="lazy" decoding="async" />
        )}
      </div>
      <p className="note">{t("demo.note")}</p>
    </>
  );
}
