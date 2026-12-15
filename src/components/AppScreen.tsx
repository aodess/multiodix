import type { AppId } from "@/content/apps";
import { asset } from "@/lib/site";
import { PhoneStage } from "./PhoneStage";

/**
 * Phone for an app page: a 3D phone with the app's screen running on it, and a pure-CSS phone
 * underneath that shows straight away and stays where WebGL is not available.
 */
export function AppScreen({ app }: { app: AppId }) {
  return (
    <PhoneStage app={app} iconUrl={asset(`/img/${app}.png`)}>
      <div className="phone reveal" aria-hidden="true">
        <div className={`screen screen-${app}`}>{app === "chuyou" ? <ChuyouScreen /> : <WorldTalkScreen />}</div>
      </div>
    </PhoneStage>
  );
}

function ChuyouScreen() {
  return (
    <div className="scr-chuyou">
      <div className="rings">
        <span /><span /><span />
        <img src={asset("/img/chuyou.png")} alt="" width={96} height={96} />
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
        <img src={asset("/img/worldtalk.png")} alt="" width={64} height={64} />
      </div>
    </div>
  );
}
