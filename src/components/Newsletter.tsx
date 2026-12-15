"use client";
import { useState } from "react";
import { integrations, site } from "@/data/config";
import { waLink } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
/** Posts to a real endpoint when one is configured. Until then it hands over to WhatsApp and says so. */
export function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  if (!integrations.newsletterEndpoint) return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <a href={waLink("Hi GRADLY, please add me to the launch list for the Class of 2027 drop.")} target="_blank" rel="noopener noreferrer" onClick={() => track("generate_lead", { method: "launch_list" })} className="btn btn-navy">Join the launch list on WhatsApp</a>
      <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="btn btn-line">Follow {site.instagram.handle}</a>
    </div>
  );
  if (state === "done") return <p className="heading text-lg" role="status">You are on the list. We will email you when the drop opens.</p>;
  return (
    <form noValidate onSubmit={async (e) => {
      e.preventDefault();
      if (!/^\S+@\S+\.\S+$/.test(email)) return setState("error");
      setState("busy");
      try { const r = await fetch(integrations.newsletterEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) }); if (!r.ok) throw 0; setState("done"); track("generate_lead", { method: "launch_list" }); } catch { setState("error"); }
    }} className="max-w-xl">
      <label htmlFor="nl" className="heading">Email address</label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row"><input id="nl" type="email" autoComplete="email" className="field" value={email} aria-invalid={state === "error"} onChange={(e) => { setEmail(e.target.value); setState("idle"); }} /><button className="btn btn-navy shrink-0" disabled={state === "busy"}>Join the launch list</button></div>
      {state === "error" && <p className="err mt-2" role="alert">That did not go through. Check the address and try again.</p>}
    </form>
  );
}
