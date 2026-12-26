"use client";

import { useActionState, useState } from "react";
import { setGoal, type GoalFormState } from "@/app/actions/goals";
import {
  DAYS_OPTIONS,
  MINUTES_OPTIONS,
  DEFAULT_DAYS_PER_WEEK,
  DEFAULT_MINUTES_PER_DAY,
} from "@/lib/goals";

const initial: GoalFormState = { error: null, success: null };

/** Parent control to set a child's weekly learning-time goal. */
export function GoalForm({
  childId,
  childName,
  initialDays = DEFAULT_DAYS_PER_WEEK,
  initialMinutes = DEFAULT_MINUTES_PER_DAY,
}: {
  childId: string;
  childName: string;
  initialDays?: number;
  initialMinutes?: number;
}) {
  const [state, action, pending] = useActionState(setGoal, initial);
  const [days, setDays] = useState(initialDays);
  const [minutes, setMinutes] = useState(initialMinutes);

  return (
    <form action={action} className="panel goal-form">
      <input type="hidden" name="child_id" value={childId} />
      <input type="hidden" name="days_per_week" value={days} />
      <input type="hidden" name="minutes_per_day" value={minutes} />

      <h2>Time goal for {childName}</h2>
      <p className="p-note !mt-2">
        We&apos;ll cheer {childName} on and email you when the goal is met, or
        about to slip.
      </p>

      <Choice label="Minutes per day" options={MINUTES_OPTIONS} value={minutes} onPick={setMinutes} />
      <Choice label="Days per week" options={DAYS_OPTIONS} value={days} onPick={setDays} />

      <p className="goal-target">
        Target: <strong>{minutes} minutes</strong> a day,{" "}
        <strong>{days} day{days === 1 ? "" : "s"}</strong> a week.
      </p>

      {state.error && <p role="alert" className="p-message p-message-error">{state.error}</p>}
      {state.success && <p role="status" className="p-message">{state.success}</p>}

      <button type="submit" disabled={pending} className="p-button">
        {pending ? "Saving…" : "Save goal"}
      </button>
    </form>
  );
}

function Choice({
  label,
  options,
  value,
  onPick,
}: {
  label: string;
  options: readonly number[];
  value: number;
  onPick: (value: number) => void;
}) {
  return (
    <div role="group" aria-label={label}>
      <p className="p-label">{label}</p>
      <div className="chip-row">
        {options.map((option) => (
          <button key={option} type="button" aria-pressed={option === value} onClick={() => onPick(option)}>
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
