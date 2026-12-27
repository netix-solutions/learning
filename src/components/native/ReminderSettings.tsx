"use client";

import { useEffect, useState } from "react";
import { clearReminder, getReminder, setReminder } from "@/lib/native-app";

/** A daily practice reminder on this iPhone or iPad. Shown only inside the app. */
export function ReminderSettings() {
  const [time, setTime] = useState("16:00");
  const [saved, setSaved] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    getReminder().then((current) => {
      if (!current) return;
      setSaved(current);
      setTime(current);
    }).catch(() => {});
  }, []);

  async function run(work: () => Promise<{ text: string; error?: boolean }>) {
    setPending(true);
    setMessage(null);
    setMessage(await work().catch(() => ({ text: "That didn't save. Please try again.", error: true })));
    setPending(false);
  }

  const save = () => run(async () => {
    if (!(await setReminder(time))) return { text: "Notifications are off for SunSharp. Turn them on in the Settings app, then try again.", error: true };
    setSaved(time);
    return { text: "Saved. We'll remind you every day." };
  });
  const remove = () => run(async () => {
    await clearReminder();
    setSaved(null);
    return { text: "The reminder is off." };
  });

  return (
    <section className="panel">
      <h2>Practice reminder</h2>
      <p className="panel-lede">A gentle nudge once a day, on this device.</p>
      <form className="mt-5 flex flex-wrap items-end gap-3" onSubmit={(event) => { event.preventDefault(); void save(); }}>
        <div className="p-field">
          <label htmlFor="reminder-time">Time</label>
          <input id="reminder-time" type="time" className="p-input" value={time} onChange={(event) => setTime(event.target.value)} required />
        </div>
        <button type="submit" disabled={pending} className="p-button">{saved ? "Change time" : "Turn on"}</button>
        {saved && <button type="button" onClick={remove} disabled={pending} className="p-button p-button-soft">Turn off</button>}
      </form>
      {message && <p role={message.error ? "alert" : "status"} className={`p-message mt-4 ${message.error ? "p-message-error" : ""}`}>{message.text}</p>}
    </section>
  );
}
