"use client";

import { useEffect, useState } from "react";

/** Shown when an admin page fails. The language is read from the cookie set by the language button. */
export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const [fr, setFr] = useState(true);
  useEffect(() => {
    setFr(!document.cookie.includes("click26_admin_lang=ar"));
  }, []);
  return (
    <div className="centered">
      <div className="login-card">
        <h1>{fr ? "Une erreur est survenue" : "حدث خطأ، حاول مرة أخرى"}</h1>
        <button className="btn btn-primary" type="button" onClick={() => reset()}>
          {fr ? "Réessayer" : "إعادة المحاولة"}
        </button>
      </div>
    </div>
  );
}
