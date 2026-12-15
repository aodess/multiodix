"use client";

import { useState } from "react";

const ENDPOINT = "https://web-production-d0650dec.up.railway.app/testers";

type Props = {
  app: string;
  name: string;
  lang: string;
  label: string;
  placeholder: string;
  send: string;
  ok: string;
  err: string;
  close: string;
};

/** "Become a tester": a small window with an email field. The request goes to the project's server and the visitor sees a confirmation. */
export function TesterForm({ app, name, lang, label, placeholder, send, ok, err, close }: Props) {
  const [state, setState] = useState<"idle" | "busy" | "ok" | "err">("idle");
  const id = `tester-${app}`;
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") || "").trim();
    setState("busy");
    try {
      const r = await fetch(ENDPOINT, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ app, email, lang }) });
      setState(r.ok ? "ok" : "err");
    } catch {
      setState("err");
    }
  }
  return (
    <>
      <button type="button" className="btn ghost tester" popoverTarget={id}>{label}</button>
      <div id={id} popover="auto" className="preview tester-box">
        <h3>{name}</h3>
        {state === "ok" ? (
          <p className="tester-ok">{ok}</p>
        ) : (
          <form onSubmit={submit}>
            <input type="email" name="email" required placeholder={placeholder} autoComplete="email" />
            <button className="btn" type="submit" disabled={state === "busy"}>{send}</button>
            {state === "err" && <p className="tester-err">{err}</p>}
          </form>
        )}
        <button type="button" className="btn ghost" popoverTarget={id} popoverTargetAction="hide">{close}</button>
      </div>
    </>
  );
}
