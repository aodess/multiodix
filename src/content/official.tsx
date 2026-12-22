import { asset } from "@/lib/site";
import Link from "next/link";
import type { AppId } from "./apps";

/**
 * Official English text about sign-in and Google user data.
 * It is the same in every site language, because Google reviews it in English.
 */
export function OfficialGoogleSection({ app }: { app: AppId }) {
  return app === "chuyou" ? <Chuyou /> : <WorldTalk />;
}

function Revoke() {
  return (
    <>
      You can disconnect at any time in the app settings and revoke access at{" "}
      <a href="https://myaccount.google.com/permissions">myaccount.google.com/permissions</a>.
    </>
  );
}

function Chuyou() {
  return (
    <>
      <h3>Sign in</h3>
      <p>
        You sign in with Apple or with Google. From Google the app receives only your account ID and
        email address, so your minutes and settings follow you to another phone.
      </p>
      <h3>Optional: free translation through your own Google account</h3>
      <p>
        Inside the app you can choose “Free translation via Google”. This is optional and only
        happens when you tap it. You sign in with Google on Google&apos;s own page and allow access.
        The app then, on your phone and only once:
      </p>
      <ul>
        <li>finds or creates a Google Cloud project named “CHUYOU” in your account;</li>
        <li>turns on the Gemini API in that project;</li>
        <li>creates one API key that is restricted to the Gemini API;</li>
        <li>
          if a new project cannot be created, looks for one of your existing projects that has
          billing turned off, so that nothing paid is ever used.
        </li>
      </ul>
      <p>
        After that, translation runs through Gemini on the free tier of your own project. The key
        stays only on your phone; the Google sign-in token is used once and is never sent to our
        servers. <Revoke />
      </p>
      <p>
        That is why the app asks Google for permission to manage your Google Cloud resources:
        creating a project, turning on an API and creating a key are only possible with this
        permission. CHUYOU does not read, change or delete anything else in your Google account.
      </p>
      <p>
        How we handle data, including Google user data, is described in the{" "}
        <Link href="/chuyou/privacy/">CHUYOU Privacy Policy</Link>.
      </p>
    </>
  );
}

function WorldTalk() {
  return (
    <>
      <h3>Sign in</h3>
      <p>
        You sign in with Google or with Apple. We use your account ID and email address to sign you
        in and find your profile again.
      </p>
      <h3>Optional: free translation through your own Google account</h3>
      <p>
        WorldTalk can translate with Gemini on the free tier of your own Google account. It starts
        only when you tap “Connect with Google” and is for people aged 18 or older. It is not offered
        in the European Economic Area, Switzerland and the United Kingdom. Speech and messages
        translated this way are sent to Google, which may use free-tier data to improve its products.
        Without this connection, translation runs through our server.
      </p>
      <p>
        The app asks for permission to manage your Google Cloud resources because it needs to find or
        create a “WorldTalk” project, turn on the Gemini API and create one API key that works only
        with Gemini. The access token is used on your device and is not sent to our server. The key is
        saved on your device; when two phones talk, our server uses it in memory for that conversation
        only and does not store it. <Revoke />
      </p>
      <p>
        Details: <Link href="/worldtalk/privacy/">WorldTalk Privacy Policy</Link>. Video:{" "}
        <a href={asset("/video/worldtalk-google-oauth-demo.mp4")}>WorldTalk Google sign-in demo</a>.
      </p>
    </>
  );
}
