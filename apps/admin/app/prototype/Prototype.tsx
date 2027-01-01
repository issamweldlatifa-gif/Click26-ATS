"use client";

/**
 * Prototype — portage littéral de `click26-admin-complet-v3.html` (fichier unique).
 * Même CSS (4 couches concaténées, scopées sous .v3app dans prototype.css),
 * mêmes écrans, mêmes données démo et mêmes fonctions que l'original :
 * connexion factice, accueil CRM, liste/pipeline, dossier candidat
 * (Formulaire / Évaluation / Suivi), entretiens, offres, paramètres et droits.
 * Aucune donnée réelle, aucun backend : tout est local au navigateur.
 */
import { useRef, useState } from "react";
import type { FormEvent } from "react";

type Cand = {
  n: string; poste: string; x: number; min: number; ville: string; s: number;
  pres: string; tel: string; mail: string; sc: number[]; note: string;
  log: string[]; rdv: string;
};
type Job = { t: string; min: number; s: string; d?: string; q?: string };
type Member = { m: string; r: string };
type Page = "home" | "list" | "file" | "agenda" | "jobs" | "set";
type Lg = "fr" | "ar";

const ST = ["Nouveau", "En étude", "Entretien", "Accepté", "Refusé"];
const TC = ["", "a", "", "g", "r"];
const CR = ["Expérience", "Communication", "Motivation", "Adéquation au poste"];

const mk = (n: string, poste: string, x: number, min: number, ville: string, s: number, pres: string): Cand => ({
  n, poste, x, min, ville, s, pres,
  tel: "00 000 000", mail: "candidat@example.com",
  sc: [0, 0, 0, 0], note: "", log: ["Candidature reçue"], rdv: "",
});

const initialC = (): Cand[] => [
  mk("Issam", "Gérant", 1, 5, "Bembla", 0, ""),
  mk("Amira (exemple)", "Coordinateur Point Relais", 3, 0, "Monastir", 1, "J’ai géré un point de retrait pendant deux ans."),
  mk("Walid (exemple)", "Logistique et stock", 6, 0, "Moknine", 2, "Responsable de dépôt, habitué aux inventaires."),
  mk("Sarra (exemple)", "Support client", 2, 0, "Sahline", 0, "Trois langues, expérience en centre d’appels."),
];

const I = {
  home: "M3 11l9-8 9 8v10h-6v-6H9v6H3z",
  list: "M6 3h9l4 4v14H6zM9 12h7M9 16h7",
  cal: "M4 6h16v15H4zM4 10h16M8 3v5M16 3v5",
  tel: "M5 3h4l2 5-3 2c1.5 3 3 4.500 6 6l2-3 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2",
  msg: "M4 5h16v12H9l-5 4z",
  mail: "M3 5h18v14H3zM3 6l9 7 9-7",
};

const L: Record<Lg, Record<string, string>> = {
  fr: { tag: "Gestion du recrutement", title: "Connexion du personnel", sub: "Réservée à l'équipe de recrutement.", mail: "E-mail", pass: "Mot de passe", show: "Afficher", go: "Se connecter", forgot: "Mot de passe oublié ?", bad: "Saisissez un e-mail valide et un mot de passe.", demo: "Démo : la réinitialisation n'est pas branchée." },
  ar: { tag: "إدارة التوظيف", title: "دخول الموظفين", sub: "هذه الصفحة خاصة بفريق التوظيف.", mail: "البريد الإلكتروني", pass: "كلمة السر", show: "إظهار", go: "تسجيل الدخول", forgot: "نسيت كلمة السر؟", bad: "أدخل بريدا إلكترونيا صحيحا وكلمة السر.", demo: "نسخة تجريبية: استرجاع كلمة السر غير مفعّل." },
};

const avg = (c: Cand): string => {
  const a = c.sc.filter(Boolean);
  return a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : "";
};

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** Logo Click26 clair/foncé selon le schéma du système, comme le <picture> de l'original. */
function LogoPic() {
  return (
    <picture className="lg">
      <source media="(prefers-color-scheme:dark)" srcSet="/logo-dark.png" />
      <img src="/logo-light.png" alt="Click26" />
    </picture>
  );
}

export default function Prototype() {
  const [out, setOut] = useState(true);
  const [lg, setLg] = useState<Lg>("fr");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState("");

  const [C, setC] = useState<Cand[]>(initialC);
  const [J, setJ] = useState<Job[]>([
    { t: "Gérant", min: 5, s: "Publiée" },
    { t: "Coordinateur Point Relais", min: 0, s: "Publiée" },
    { t: "Logistique et stock", min: 0, s: "Publiée" },
    { t: "Support client", min: 0, s: "Publiée" },
  ]);
  const [U, setU] = useState<Member[]>([{ m: "admin@example.com", r: "Administrateur" }]);

  const [page, setPage] = useState<Page>("home");
  const [cur, setCur] = useState(0);
  const [tab, setTab] = useState(0);
  const [view, setView] = useState<"board" | "list">("board");
  const [f, setF] = useState(-1);
  const [q, setQ] = useState("");
  const [tpl, setTpl] = useState(0);
  const [ed, setEd] = useState(-1);

  // Brouillons des formulaires (équivalents des lectures DOM de l'original)
  const [msgDraft, setMsgDraft] = useState("");
  const [rdvDraft, setRdvDraft] = useState("");
  const [jt, setJt] = useState("");
  const [jm, setJm] = useState("0");
  const [jd, setJd] = useState("");
  const [jq, setJq] = useState("");
  const [js, setJs] = useState("Brouillon");
  const [inviteMail, setInviteMail] = useState("");
  const [inviteRole, setInviteRole] = useState("Recruteur");

  const [toastMsg, setToastMsg] = useState("");
  const toastTimer = useRef<number | undefined>(undefined);
  const toast = (t: string) => {
    setToastMsg(t);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(""), 2500);
  };

  const go = (p: Page) => {
    setPage(p);
    window.scrollTo(0, 0);
  };
  const openC = (i: number) => {
    setCur(i);
    setTab(0);
    go("file");
  };
  const setFilter = (i: number) => {
    setF(i);
    setView("list");
    go("list");
  };
  const patchC = (i: number, patch: Partial<Cand>) =>
    setC((cs) => cs.map((c, idx) => (idx === i ? { ...c, ...patch } : c)));

  // --- Connexion factice (comme dans l'HTML) ---
  const signIn = (ev?: FormEvent) => {
    ev?.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email) || !pw) {
      setErr(L[lg].bad);
      return;
    }
    setPw("");
    setErr("");
    setOut(false);
    go("home");
  };
  const logout = () => {
    setOut(true);
    window.scrollTo(0, 0);
  };

  // --- Export CSV (même logique que l'original) ---
  const csv = () => {
    const t = [["Nom", "Poste", "Ville", "Statut"], ...C.map((c) => [c.n, c.poste, c.ville, ST[c.s]])]
      .map((r) => r.map((x) => '"' + String(x).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"').join(","))
      .join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + t], { type: "text/csv" }));
    a.download = "candidatures.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  // --- Modèles de message (onglet Suivi) ---
  const templates = (c: Cand): [string, string][] => [
    ["Demande de documents", "Merci de nous envoyer votre CV à jour et vos justificatifs d'expérience."],
    ["Convocation à un entretien", `Nous souhaitons vous rencontrer${c.rdv ? " le " + c.rdv.replace("T", " à ") : ""}. Merci de confirmer votre présence.`],
    ["Réponse négative", "Nous avons étudié votre dossier et nous ne pouvons pas y donner suite. Merci pour votre intérêt."],
  ];
  const buildMsg = (c: Cand, ti: number) =>
    "Bonjour " + c.n + ",\n\n" + templates(c)[ti][1] + "\n\nCordialement,\nClick26";

  const openTab = (ti: number) => {
    setTab(ti);
    if (ti === 2) {
      // l'original relit le textarea à chaque affichage ; on réamorce les brouillons
      setMsgDraft(buildMsg(C[cur], tpl));
      setRdvDraft(C[cur].rdv);
    }
  };

  const setS = (s: number) => {
    setC((cs) => cs.map((c, idx) => (idx === cur ? { ...c, s, log: [...c.log, "Statut : " + ST[s]] } : c)));
    toast("Statut mis à jour");
  };

  const plan = () => {
    if (!rdvDraft) return toast("Choisissez une date et une heure");
    const d = rdvDraft;
    setC((cs) =>
      cs.map((c, idx) =>
        idx === cur ? { ...c, rdv: d, s: 2, log: [...c.log, "Entretien planifié le " + d.replace("T", " à ")] } : c,
      ),
    );
    setTpl(1);
    setMsgDraft(buildMsg({ ...C[cur], rdv: d }, 1));
    toast("Entretien planifié");
  };

  const send = (k: "mail" | "wa") => {
    const c = C[cur];
    const b = encodeURIComponent(msgDraft);
    setC((cs) =>
      cs.map((x, idx) => (idx === cur ? { ...x, log: [...x.log, "Message préparé (" + (k === "wa" ? "WhatsApp" : "e-mail") + ")"] } : x)),
    );
    const u =
      k === "wa"
        ? `https://wa.me/216${c.tel.replace(/\D/g, "")}?text=${b}`
        : `mailto:${c.mail}?subject=Votre%20candidature%20Click26&body=${b}`;
    window.open(u, "_blank");
  };

  // --- Offres : édition ---
  const resetJobForm = (j?: Job) => {
    setJt(j?.t ?? "");
    setJm(String(j?.min ?? 0));
    setJd(j?.d ?? "");
    setJq(j?.q ?? "");
    setJs(j?.s ?? "Brouillon");
  };
  const editJob = (i: number) => {
    setEd(i);
    resetJobForm(J[i]);
    window.setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 0);
  };
  const newJob = () => {
    setEd(-1);
    resetJobForm();
    go("jobs");
  };
  const saveJ = () => {
    const j: Job = { t: jt.trim(), min: +jm || 0, s: js, d: jd, q: jq };
    if (!j.t) return toast("Saisissez l'intitulé");
    if (ed < 0) {
      setJ((js2) => [...js2, j]);
    } else {
      const old = J[ed].t;
      setC((cs) => cs.map((c) => (c.poste === old ? { ...c, poste: j.t, min: j.min } : c)));
      setJ((js2) => js2.map((o, idx) => (idx === ed ? j : o)));
    }
    setEd(-1);
    resetJobForm();
    toast("Offre enregistrée");
  };

  const invite = () => {
    const m = inviteMail.trim();
    if (!/^\S+@\S+\.\S+$/.test(m)) return toast("E-mail invalide");
    setU((us) => [...us, { m, r: inviteRole }]);
    setInviteMail("");
    toast("Membre ajouté (démo)");
  };

  // --- Petits éléments répétés (identiques à l'original) ---
  const tag = (c: Cand) => <span className={`tag ${TC[c.s]}`}>{ST[c.s]}</span>;
  const empty = (t: string) => <p className="m">{t}</p>;
  const person = (c: Cand, i: number) => (
    <button key={i} className="person" onClick={() => openC(i)}>
      <span className="av">{c.n[0]}</span>
      <span className="grow">
        <strong>{c.n}</strong>
        <br />
        <span className="m">{c.poste}, {c.x} an{c.x > 1 ? "s" : ""}, {c.ville}</span>
        <br />
        {tag(c)}{" "}
        {c.x < c.min ? <span className="tag a">Expérience insuffisante</span> : null}
      </span>
      <span className="ring" style={{ "--p": (Number(avg(c)) || 0) * 20 } as React.CSSProperties} aria-label="Note">
        <b>{avg(c) || "–"}</b>
      </span>
    </button>
  );

  // --- Écrans ---
  const homeView = () => {
    const n = (i: number) => C.filter((c) => c.s === i).length;
    const nw = C.filter((c) => c.s === 0);
    const kpis: [string, number, string, () => void][] = [
      ["Candidatures", C.length, I.list, () => go("list")],
      ["Nouvelles", nw.length, I.msg, () => setFilter(0)],
      ["Entretiens", n(2), I.cal, () => go("agenda")],
      ["Acceptés", n(3), "M5 12l5 5 9-10", () => setFilter(3)],
    ];
    const quick: [string, string, () => void][] = [
      ["Nouvelle offre", "M12 5v14M5 12h14", newJob],
      ["À évaluer", I.list, () => setFilter(1)],
      ["Entretiens", I.cal, () => go("agenda")],
      ["Exporter", "M12 4v11M7 10l5 5 5-5M5 20h14", csv],
    ];
    return (
      <>
        <div className="kpis">
          {kpis.map((k) => (
            <button key={k[0]} onClick={k[3]}>
              {k[0]}
              <span>
                <i className="dot"><Icon d={k[2]} /></i>
                {k[1]}
              </span>
            </button>
          ))}
        </div>
        <div className="card">
          <h2>Vue d’ensemble</h2>
          <div className="over">
            <button className="hi" onClick={() => go("list")}>
              Dossiers en cours<strong>{n(0) + n(1) + n(2)}</strong>
            </button>
            <button onClick={() => go("jobs")}>
              Offres publiées<strong>{J.filter((j) => j.s === "Publiée").length}</strong>
            </button>
          </div>
          <h2 className="sec">{nw.length} candidature(s) à lire</h2>
          <div className="folk">
            {nw.map((c) => (
              <button key={c.n} onClick={() => openC(C.indexOf(c))}>
                <span className="av">{c.n[0]}</span>
                {c.n.split(" ")[0]}
              </button>
            ))}
            {nw.length === 0 ? empty("Tout est traité.") : null}
          </div>
        </div>
        <h2 className="sec">Actions rapides</h2>
        <div className="quick">
          {quick.map((qq) => (
            <button key={qq[0]} onClick={qq[2]}>
              <i className="dot"><Icon d={qq[1]} /></i>
              {qq[0]}
            </button>
          ))}
        </div>
      </>
    );
  };

  const listView = () => {
    const r = C.map((c, i) => ({ c, i })).filter(
      ({ c }) => (f < 0 || c.s === f) && (c.n + c.poste + c.ville).toLowerCase().includes(q.toLowerCase()),
    );
    return (
      <>
        <h1>Candidatures</h1>
        <div className="row">
          <button onClick={csv}>Exporter en CSV</button>
        </div>
        <div className="row">
          <input
            aria-label="Rechercher"
            placeholder="Rechercher un nom, un poste, une ville"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="chips">
          <button
            onClick={() => {
              setView((v) => (v === "board" ? "list" : "board"));
              setF(-1);
            }}
          >
            {view === "board" ? "Vue liste" : "Vue pipeline"}
          </button>
        </div>
        <div className="chips" hidden={view === "board"}>
          {["Toutes", ...ST].map((s, i) => (
            <button key={s} className={f === i - 1 ? "on" : ""} onClick={() => setF(i - 1)}>
              {s}
            </button>
          ))}
        </div>
        <div id="rows">
          {view === "board" ? (
            <div className="board">
              {ST.map((name, i) => {
                const a = r.filter(({ c }) => c.s === i);
                return (
                  <section key={name} className="col">
                    <h2>{name}<span>{a.length}</span></h2>
                    {a.map(({ c, i: ci }) => person(c, ci))}
                    {a.length === 0 ? empty("Personne à cette étape.") : null}
                  </section>
                );
              })}
            </div>
          ) : (
            <>
              {r.map(({ c, i: ci }) => person(c, ci))}
              {r.length === 0 ? empty("Aucune candidature avec ces critères.") : null}
            </>
          )}
        </div>
      </>
    );
  };

  const fileView = () => {
    const c = C[cur];
    let b: React.ReactNode = null;
    if (tab === 0) {
      b = (
        <div className="two">
          <div className="card">
            <h2>Formulaire de candidature</h2>
            <dl>
              {(
                [
                  ["Poste demandé", c.poste],
                  ["Expérience", c.x + (c.x > 1 ? " ans" : " an") + (c.min ? " (demandé : " + c.min + ")" : "")],
                  ["Résidence", c.ville],
                  ["Téléphone", c.tel],
                  ["E-mail", c.mail],
                ] as [string, string][]
              ).map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="card">
            <h2>Présentation</h2>
            <p>{c.pres || <span className="m">Aucune présentation exploitable. Demandez-la au candidat.</span>}</p>
            <div className="row">
              <button onClick={() => toast("Démo : le CV PDF s’ouvrira ici")}>
                <Icon d={I.list} />
                Ouvrir le CV
              </button>
            </div>
          </div>
        </div>
      );
    }
    if (tab === 1) {
      b = (
        <div className="card">
          <h2>
            Grille d’évaluation {avg(c) ? <span className="tag">{avg(c)}/5</span> : null}
          </h2>
          {CR.map((k, i) => (
            <div key={k}>
              <strong>{k}</strong>
              <div className="scale">
                {[1, 2, 3, 4, 5].map((v) => (
                  <button
                    key={v}
                    aria-label={`${k} ${v} sur 5`}
                    className={c.sc[i] === v ? "on" : ""}
                    onClick={() => patchC(cur, { sc: c.sc.map((x, xi) => (xi === i ? v : x)) })}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <label htmlFor="note">Commentaire interne</label>
          <textarea
            id="note"
            rows={4}
            value={c.note}
            onChange={(e) => patchC(cur, { note: e.target.value })}
          />
        </div>
      );
    }
    if (tab === 2) {
      const T = templates(c);
      b = (
        <div className="two">
          <div className="card">
            <h2>Envoyer un message</h2>
            <label htmlFor="tp">Modèle</label>
            <select
              id="tp"
              value={tpl}
              onChange={(e) => {
                const ti = +e.target.value;
                setTpl(ti);
                setMsgDraft(buildMsg(c, ti));
              }}
            >
              {T.map((t, i) => (
                <option key={t[0]} value={i}>
                  {t[0]}
                </option>
              ))}
            </select>
            <label htmlFor="bd">Message</label>
            <textarea id="bd" rows={6} value={msgDraft} onChange={(e) => setMsgDraft(e.target.value)} />
            <div className="row">
              <button className="pri" onClick={() => send("mail")}>
                <Icon d={I.mail} />
                E-mail
              </button>
              <button onClick={() => send("wa")}>
                <Icon d={I.msg} />
                WhatsApp
              </button>
            </div>
          </div>
          <div className="card">
            <h2>Entretien</h2>
            <label htmlFor="dt">Date et heure</label>
            <input type="datetime-local" id="dt" value={rdvDraft} onChange={(e) => setRdvDraft(e.target.value)} />
            <div className="row">
              <button className="pri" onClick={plan}>
                <Icon d={I.cal} />
                Planifier
              </button>
            </div>
            <h2 style={{ marginTop: 20 }}>Historique</h2>
            {c.log.map((l, li) => (
              <div key={li} className="log">
                {l}
              </div>
            ))}
          </div>
        </div>
      );
    }
    return (
      <>
        <button onClick={() => go("list")}>
          <Icon d="M15 5l-7 7 7 7" />
          Retour aux candidatures
        </button>
        <div className="head">
          <span className="av">{c.n[0]}</span>
          <div className="grow">
            <h1>{c.n}</h1>
            <div className="m">{c.poste}</div>
          </div>
        </div>
        <div className="acts">
          <a className="btn" href={`tel:${c.tel.replace(/ /g, "")}`}>
            <Icon d={I.tel} />
            Appeler
          </a>
          <button onClick={() => openTab(2)}>
            <Icon d={I.msg} />
            Écrire
          </button>
          <button onClick={() => openTab(1)}>
            <Icon d="M12 3l3 6 6 1-4.5 4.5 1 6.500-5.500-3-5.500 3 1-6.500L3 10l6-1z" />
            Évaluer
          </button>
        </div>
        <label htmlFor="st">Décision</label>
        <select id="st" value={c.s} onChange={(e) => setS(+e.target.value)}>
          {ST.map((s, i) => (
            <option key={s} value={i}>
              {s}
            </option>
          ))}
        </select>
        <div className="tabs">
          {["Formulaire", "Évaluation", "Suivi"].map((t, i) => (
            <button key={t} className={i === tab ? "on" : ""} onClick={() => openTab(i)}>
              {t}
            </button>
          ))}
        </div>
        {b}
      </>
    );
  };

  const agendaView = () => {
    const a = C.map((c, i) => ({ c, i }))
      .filter(({ c }) => c.rdv)
      .sort((x, y) => x.c.rdv.localeCompare(y.c.rdv));
    return (
      <>
        <h1>Entretiens</h1>
        <div className="card">
          {a.map(({ c, i }) => (
            <div key={i}>
              <h2 style={{ margin: "8px 0 0" }}>{c.rdv.replace("T", " à ")}</h2>
              {person(c, i)}
            </div>
          ))}
          {a.length === 0
            ? empty("Aucun entretien. Planifiez-en un depuis l’onglet Suivi d’un dossier.")
            : null}
        </div>
      </>
    );
  };

  const jobsView = () => (
    <>
      <h1>Offres d’emploi</h1>
      <div className="card">
        {J.map((o, i) => (
          <button key={i} className="person" onClick={() => editJob(i)}>
            <span className="grow">
              <strong>{o.t}</strong>
              <br />
              <span className="m">
                {C.filter((c) => c.poste === o.t).length} candidat(s), {o.min} an(s) minimum
              </span>
            </span>
            <span className={`tag ${o.s === "Publiée" ? "g" : "a"}`}>{o.s}</span>
          </button>
        ))}
      </div>
      <div className="card">
        <h2>{ed < 0 ? "Nouvelle offre" : "Modifier l'offre"}</h2>
        <label htmlFor="jt">Intitulé</label>
        <input id="jt" dir="auto" value={jt} onChange={(e) => setJt(e.target.value)} />
        <label htmlFor="jm">Expérience minimale (années)</label>
        <input id="jm" type="number" min="0" value={jm} onChange={(e) => setJm(e.target.value)} />
        <label htmlFor="jd">Description et exigences</label>
        <textarea id="jd" rows={4} dir="auto" value={jd} onChange={(e) => setJd(e.target.value)} />
        <label htmlFor="jq">Questions du formulaire (une par ligne)</label>
        <textarea id="jq" rows={3} dir="auto" value={jq} onChange={(e) => setJq(e.target.value)} />
        <label htmlFor="js">Statut</label>
        <select id="js" value={js} onChange={(e) => setJs(e.target.value)}>
          {["Brouillon", "Publiée", "Fermée"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <div className="row">
          <button
            onClick={() => {
              setEd(-1);
              resetJobForm();
            }}
          >
            Nouvelle
          </button>
          <button className="pri" onClick={saveJ}>
            Enregistrer l’offre
          </button>
        </div>
      </div>
    </>
  );

  const settingsView = () => (
    <>
      <h1>Paramètres et droits</h1>
      <div className="card">
        <h2>Équipe</h2>
        {U.map((u, i) => (
          <div key={i} className="person">
            <span className="grow">
              <strong>{u.m}</strong>
              <br />
              <span className="m">{u.r}</span>
            </span>
            {i ? (
              <button
                onClick={() =>
                  setU((us) => us.filter((_, ui) => ui !== i))
                }
              >
                Retirer
              </button>
            ) : null}
          </div>
        ))}
      </div>
      <div className="card">
        <h2>Inviter un membre</h2>
        <label htmlFor="um">E-mail</label>
        <input id="um" type="email" value={inviteMail} onChange={(e) => setInviteMail(e.target.value)} />
        <label htmlFor="ur">Rôle</label>
        <select id="ur" value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}>
          <option>Recruteur</option>
          <option>Lecteur</option>
          <option>Administrateur</option>
        </select>
        <div className="row">
          <button className="pri" onClick={invite}>
            Ajouter
          </button>
        </div>
      </div>
      <div className="row">
        <button onClick={logout}>Se déconnecter</button>
      </div>
    </>
  );

  const topBar = (
    <div className="top">
      <LogoPic />
      <button className="round" aria-label="Nouvelles candidatures" onClick={() => setFilter(0)}>
        <Icon d="M6 17v-6a6 6 0 0112 0v6l2 2H4zM10 21h4" />
      </button>
      <button className="round" aria-label="Se déconnecter" onClick={logout}>
        <Icon d="M9 4H5v16h4M14 8l4 4-4 4M8 12h10" />
      </button>
      <span className="av">I</span>
    </div>
  );

  const navItems: [Page, string, string][] = [
    ["home", "Accueil", I.home],
    ["list", "Candidatures", I.list],
    ["agenda", "Entretiens", I.cal],
    ["jobs", "Offres", "M4 8h16v12H4zM9 8V4h6v4"],
    ["set", "Droits", "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"],
  ];

  const login = (
    <div id="login" lang={lg} dir={lg === "ar" ? "rtl" : "ltr"}>
      <div className="brand">
        <LogoPic />
        <p>{L[lg].tag}</p>
        <svg className="net" viewBox="0 0 320 120" aria-hidden="true">
          <path d="M20 90L90 35L165 70L240 22L300 80M90 35L240 22M20 90L165 70L300 80" />
          <circle cx="20" cy="90" r="6" />
          <circle cx="90" cy="35" r="6" />
          <circle className="hub" cx="165" cy="70" r="10" />
          <circle cx="240" cy="22" r="6" />
          <circle cx="300" cy="80" r="6" />
        </svg>
      </div>
      <form id="lf" onSubmit={signIn}>
        <h1>{L[lg].title}</h1>
        <p className="m">{L[lg].sub}</p>
        <label htmlFor="em">{L[lg].mail}</label>
        <div className="field">
          <Icon d="M3 5h18v14H3zM3 6l9 7 9-7" />
          <input
            id="em"
            type="email"
            autoComplete="username"
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <label htmlFor="pw">{L[lg].pass}</label>
        <div className="field">
          <Icon d="M6 10h12v11H6zM8 10V7a4 4 0 018 0v3" />
          <input
            id="pw"
            type={showPw ? "text" : "password"}
            autoComplete="current-password"
            dir="ltr"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
          />
          <button
            type="button"
            aria-label="Afficher le mot de passe"
            aria-pressed={showPw}
            onClick={() => setShowPw((v) => !v)}
          >
            <Icon d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6" />
          </button>
        </div>
        <p id="err" role="alert">
          {err}
        </p>
        <button type="submit" className="pri">
          {L[lg].go}
        </button>
        <button type="button" className="link" onClick={() => toast(L[lg].demo)}>
          {L[lg].forgot}
        </button>
        <div className="langs">
          <button type="button" className={lg === "fr" ? "on" : ""} onClick={() => { setLg("fr"); setErr(""); }}>
            Français
          </button>
          <button type="button" className={lg === "ar" ? "on" : ""} onClick={() => { setLg("ar"); setErr(""); }}>
            العربية
          </button>
        </div>
      </form>
    </div>
  );

  return (
    <div className={`v3app${out ? " out" : ""}`}>
      {out ? (
        login
      ) : (
        <>
          <aside id="nav">
            <div className="logo">Click26</div>
            {navItems.map(([p, label, icon]) => (
              <button
                key={p}
                aria-label={label}
                className={page === p || (page === "file" && p === "list") ? "on" : ""}
                onClick={() => go(p)}
              >
                <Icon d={icon} />
                <span>{label}</span>
              </button>
            ))}
          </aside>
          <main id="v">
            {topBar}
            {page === "home" && homeView()}
            {page === "list" && listView()}
            {page === "file" && fileView()}
            {page === "agenda" && agendaView()}
            {page === "jobs" && jobsView()}
            {page === "set" && settingsView()}
          </main>
        </>
      )}
      <div id="toast" role="status" style={{ display: toastMsg ? "block" : "none" }}>
        {toastMsg}
      </div>
    </div>
  );
}
