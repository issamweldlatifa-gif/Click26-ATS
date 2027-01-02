/** Shown at once when a page is requested, so the screen never sits still while content loads. */
export default function Loading() {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
    </div>
  );
}
