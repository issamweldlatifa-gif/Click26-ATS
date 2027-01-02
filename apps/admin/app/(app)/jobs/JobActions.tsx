"use client";

import type { FormEvent } from "react";

type Labels = {
  publish: string;
  unpublish: string;
  deleteLabel: string;
  confirm: string;
  hasApps: string;
};

/**
 * Per-offer actions in the jobs list: publish/unpublish toggle, and (admins only)
 * permanent delete — replaced by a note when the offer already has candidates.
 */
export function JobActions({
  id,
  published,
  canDelete,
  appsCount,
  labels,
  toggleAction,
  deleteAction,
}: {
  id: string;
  published: boolean;
  canDelete: boolean;
  appsCount: number;
  labels: Labels;
  toggleAction: (formData: FormData) => Promise<void>;
  deleteAction: (formData: FormData) => Promise<void>;
}) {
  const onDelete = (e: FormEvent<HTMLFormElement>) => {
    if (!window.confirm(labels.confirm)) e.preventDefault();
  };

  return (
    <>
      <form action={toggleAction}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="status" value={published ? "draft" : "published"} />
        <button className="btn btn-sm" type="submit">
          {published ? labels.unpublish : labels.publish}
        </button>
      </form>
      {canDelete &&
        (appsCount === 0 ? (
          <form action={deleteAction} onSubmit={onDelete}>
            <input type="hidden" name="id" value={id} />
            <button className="btn btn-sm btn-danger" type="submit">
              {labels.deleteLabel}
            </button>
          </form>
        ) : (
          <span className="m">{labels.hasApps}</span>
        ))}
    </>
  );
}
