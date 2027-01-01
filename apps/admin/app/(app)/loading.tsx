export default function Loading() {
  return (
    <div className="page-loading" role="status" aria-live="polite">
      <picture className="lg">
        <source media="(prefers-color-scheme:dark)" srcSet="/logo-dark.png" />
        <img src="/logo-light.png" alt="Click26" />
      </picture>
      <span className="spinner" aria-hidden="true" />
      <span className="skl" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="sr-only">…</span>
    </div>
  );
}
