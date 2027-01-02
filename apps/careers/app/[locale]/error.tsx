"use client";

/** Shown when a page fails. Labels are bilingual; the locale is not available in error boundaries. */
export default function CareersError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="content-page">
      <div className="container job-detail">
        <h1>حدث خطأ، حاول مرة أخرى</h1>
        <p className="job-text">Une erreur est survenue, veuillez réessayer.</p>
        <button className="btn-yellow" type="button" onClick={() => reset()}><span>إعادة المحاولة · Réessayer</span></button>
      </div>
    </main>
  );
}
