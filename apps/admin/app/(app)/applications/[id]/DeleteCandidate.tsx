"use client";

import { useState } from "react";
import type { FormEvent } from "react";

/** Delete button: asks for confirmation before the server action runs. */
export function DeleteCandidate({
  action,
  id,
  buttonLabel,
  confirmText,
}: {
  action: (formData: FormData) => Promise<void>;
  id: string;
  buttonLabel: string;
  confirmText: string;
}) {
  const [busy, setBusy] = useState(false);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    if (!window.confirm(confirmText)) {
      e.preventDefault();
      return;
    }
    setBusy(true);
  };

  return (
    <form action={action} onSubmit={onSubmit}>
      <input type="hidden" name="id" value={id} />
      <button className="btn btn-danger" type="submit" disabled={busy}>
        {buttonLabel}
      </button>
    </form>
  );
}
