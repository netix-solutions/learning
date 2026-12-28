"use client";

import { useActionState, useEffect, useState } from "react";
import { createChild, type ChildFormState } from "@/app/actions/children";
import { GRADES } from "@/lib/types";
import { OpenChildButton } from "@/components/OpenChildButton";
import { AVATAR_DEFS, DEFAULT_AVATAR, FREE_AVATARS, Avatar } from "@/components/Avatar";
import { gaEvent } from "@/lib/gtag";

const initial: ChildFormState = { error: null, success: null };

/** `cost` says what this child adds to the plan, before anything is charged. */
export function AddChildForm({ cost }: { cost?: string | null }) {
  const [state, action, pending] = useActionState(createChild, initial);
  const [avatar, setAvatar] = useState(DEFAULT_AVATAR);
  const [grade, setGrade] = useState("");

  useEffect(() => {
    if (!state.child) return;
    gaEvent("add_child");
  }, [state.child]);

  // Plain links, not a refresh: refreshing this page in place can hang.
  if (state.child)
    return (
      <div className="child-ready">
        <p role="status" className="p-message">{state.success}</p>
        <OpenChildButton childId={state.child.id} name={state.child.name} />
        <div className="child-ready-more">
          <a href="/parent?add=1" className="p-button p-button-soft">Add another child</a>
          <a href="/parent" className="p-button p-button-soft">See my kids</a>
        </div>
      </div>
    );

  return (
    <form action={action} className="add-child-form">
      <div>
        <div className="p-field">
          <label htmlFor="child-name">Child&apos;s first name</label>
          <input id="child-name" name="display_name" type="text" placeholder="Emma" className="p-input" required />
        </div>
        <div className="p-field">
          <label htmlFor="child-username">Username</label>
          <input
            id="child-username"
            name="username"
            type="text"
            autoCapitalize="none"
            placeholder="sunnyfox"
            className="p-input"
            required
          />
        </div>
        <div className="p-field">
          <label htmlFor="child-pin">4-digit PIN</label>
          <input
            id="child-pin"
            name="pin"
            type="text"
            inputMode="numeric"
            maxLength={4}
            placeholder="1234"
            aria-describedby="child-pin-note"
            className="p-input max-w-40 tracking-[0.3em]"
            required
          />
          <span id="child-pin-note" className="p-note">Your child uses this to log in.</span>
        </div>
      </div>

      <div>
        <div role="group" aria-label="Grade">
          <p className="p-label">Grade</p>
          <div className="grade-picker">
            {GRADES.map((g) => (
              <button type="button" key={g} onClick={() => setGrade(g)} aria-pressed={grade === g}>
                {g}
              </button>
            ))}
          </div>
          <input type="hidden" name="grade" value={grade} />
        </div>

        <div role="group" aria-label="Avatar">
          <p className="p-label">Pick an avatar</p>
          <div className="avatar-picker">
            {AVATAR_DEFS.filter((a) => FREE_AVATARS.includes(a.id)).map((a) => (
              <button
                type="button"
                key={a.id}
                onClick={() => setAvatar(a.id)}
                title={a.name}
                aria-label={a.name}
                aria-pressed={avatar === a.id}
              >
                <Avatar id={a.id} className="h-full w-full" />
              </button>
            ))}
          </div>
          <p className="picture-more">Your child can earn more by practicing.</p>
          <input type="hidden" name="avatar" value={avatar} />
        </div>

        {state.error && <p role="alert" className="p-message p-message-error">{state.error}</p>}

        {cost && <p className="add-child-cost">{cost}</p>}
        <button type="submit" disabled={pending} className="p-button">
          {pending ? "Adding…" : "Add child"}
        </button>
      </div>
    </form>
  );
}
