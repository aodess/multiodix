import { getApp, type AppId } from "@/content/apps";
import { asset } from "@/lib/site";

/** Animated phone screen for an app page. Pure CSS animation, no video download. */
export function AppScreen({ app }: { app: AppId }) {
  return (
    <div className="phone reveal" aria-hidden="true">
      <div className={`screen screen-${app}`}>{app === "chuyou" ? <ChuyouScreen /> : app === "worldtalk" ? <WorldTalkScreen /> : <IconScreen app={app} />}</div>
    </div>
  );
}

function ChuyouScreen() {
  return (
    <div className="scr-chuyou">
      <div className="rings">
        <span /><span /><span />
        <img src={asset("/img/chuyou.webp")} alt="" width={96} height={96} />
      </div>
      <div className="bars">
        {Array.from({ length: 14 }, (_, i) => (
          <i key={i} style={{ animationDelay: `${(i % 7) * -0.13}s` }} />
        ))}
      </div>
      <div className="lines">
        <b /><b /><b />
      </div>
    </div>
  );
}

function WorldTalkScreen() {
  return (
    <div className="scr-wt">
      <div className="bubble b1"><em />Hola, ¿cómo estás?</div>
      <div className="bubble b1 tr"><em />Hi, how are you?</div>
      <div className="bubble b2"><em />Отлично, спасибо!</div>
      <div className="bubble b2 tr"><em />Muy bien, gracias</div>
      <div className="mic">
        <img src={asset("/img/worldtalk.webp")} alt="" width={64} height={64} />
      </div>
    </div>
  );
}

/** Calm screen for apps without their own animation: the icon with signal rings. */
function IconScreen({ app }: { app: AppId }) {
  return (
    <div className="scr-chuyou scr-icon">
      <div className="rings">
        <span /><span /><span />
        <img src={asset(getApp(app).icon)} alt="" width={96} height={96} />
      </div>
      {app === "universe" ? null : app === "zehoze" ? (
        /* A document app: lines of a lease being written instead of a voice waveform. */
        <div className="lines">
          <b /><b /><b />
        </div>
      ) : (
        <div className="bars">
          {Array.from({ length: 14 }, (_, i) => (
            <i key={i} style={{ animationDelay: `${(i % 7) * -0.13}s` }} />
          ))}
        </div>
      )}
    </div>
  );
}
