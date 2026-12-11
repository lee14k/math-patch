import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  guides,
  problem,
  twoDigitProblem,
  topics,
  type Blank,
  type Topic,
} from "./problems";
import Flashcards from "./Flashcards";
import "./style.css";

const key = "math-patch-v1";
const focusedRounds = {
  Tens: {
    title: "Multiplication by tens",
    description: "Use rods worth ten to break apart facts like 30 × 6.",
    button: "Start tens round",
  },
  "Two-digit": {
    title: "Two-digit multiplication",
    description:
      "Use the distributive property to split bigger numbers into tens and ones.",
    button: "Start two-digit round",
  },
} as const;
type FocusedMode = keyof typeof focusedRounds;
const focusedModes = Object.keys(focusedRounds) as FocusedMode[];
type Mode = Topic | "Mixed" | FocusedMode;
const roundCards = [
  {
    mode: "Distributive",
    title: "Distributive property",
    detail: "Break a factor into smaller parts.",
    example: "4 × (5 + 2)",
    tone: "sage",
  },
  {
    mode: "Commutative",
    title: "Commutative property",
    detail: "Swap the numbers in a fact.",
    example: "3 × 4 = 4 × 3",
    tone: "blue",
  },
  {
    mode: "Associative",
    title: "Associative property",
    detail: "Try grouping a different pair first.",
    example: "(2 + 3) + 4",
    tone: "lilac",
  },
  {
    mode: "Identity",
    title: "Identity property",
    detail: "Add zero or multiply by one.",
    example: "6 × 1 = 6",
    tone: "peach",
  },
  {
    mode: "Tens",
    title: focusedRounds.Tens.title,
    detail: "Count groups of ten with rods.",
    example: "30 × 6",
    tone: "gold",
  },
  {
    mode: "Two-digit",
    title: focusedRounds["Two-digit"].title,
    detail: "Split a number into tens and ones.",
    example: "4 × (20 + 3)",
    tone: "aqua",
  },
] as const;
function roundName(mode: Mode) {
  return (
    roundCards.find((card) => card.mode === mode)?.title ?? "Mixed practice"
  );
}
type Session = {
  mode: Mode;
  tensPractice?: boolean;
  round: number;
  step: number;
  solved: boolean;
  answers: string[];
  counts: Record<Topic, number>;
};
const initial: Session = {
  mode: "Mixed",
  tensPractice: true,
  round: 0,
  step: 0,
  solved: false,
  answers: [],
  counts: { Distributive: 0, Commutative: 0, Associative: 0, Identity: 0 },
};
const natural = (n: unknown) =>
  typeof n === "number" && Number.isSafeInteger(n) && n >= 0;
function restore(): Session {
  try {
    const s = JSON.parse(localStorage.getItem(key) || "null");
    if (
      s &&
      [...topics, "Mixed", ...focusedModes].includes(s.mode) &&
      natural(s.round) &&
      natural(s.step) &&
      s.step <= 5 &&
      typeof s.solved === "boolean" &&
      Array.isArray(s.answers) &&
      s.answers.every((a: unknown) => typeof a === "string") &&
      topics.every((t) => natural(s.counts?.[t]))
    )
      return s;
  } catch {
    /* Storage may be unavailable in private browsing. */
  }
  return initial;
}
const mixed: Topic[] = [
  "Distributive",
  "Distributive",
  "Commutative",
  "Associative",
  "Identity",
];
type Page = "home" | "practice" | "guide" | "progress" | "flashcards";
function pageFromHash(): Page {
  const hash = location.hash.slice(1);
  return hash === "flashcards" ||
    hash === "practice" ||
    hash === "guide" ||
    hash === "progress"
    ? hash
    : "home";
}
function Icon({ name }: { name: "bulb" | "check" | "book" | "flag" }) {
  const paths = {
    bulb: "M9 18h6m-5 3h4M8 14a7 7 0 1 1 8 0c-1 .8-1 2-1 2H9s0-1.2-1-2Z",
    check: "m5 12 4 4L19 6",
    book: "M3 5c4-1 6-1 9 1 3-2 5-2 9-1v14c-4-1-6-1-9 1-3-2-5-2-9-1Zm9 1v14",
    flag: "M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0",
  };
  return (
    <svg
      className="ico"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
function ArrayModel({
  parts,
  unit = 1,
}: {
  parts: [number, number, number];
  unit?: 1 | 10;
}) {
  const [width, first, second] = parts;
  return (
    <div
      className="model"
      role="img"
      aria-label={
        first +
        " green rows and " +
        second +
        " gold rows, each with " +
        width +
        (unit === 10 ? " rods worth ten each" : " dots")
      }
    >
      <div className="array">
        {[first, second].map((rows, i) => (
          <div className="part" key={i}>
            <div
              className="dots"
              style={{ "--n": width } as React.CSSProperties}
            >
              {Array.from({ length: rows * width }, (_, j) => (
                <i className={unit === 10 ? "dot ten-rod" : "dot"} key={j} />
              ))}
            </div>
            <span className="bracket" />
            <span className="label">
              {width * unit} × {i === 0 ? first : "?"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
function App() {
  const [page, setPage] = useState(pageFromHash);
  const [s, set] = useState(restore);
  const [message, say] = useState("");
  const [invalidBlank, setInvalidBlank] = useState<number | null>(null);
  const [hint, showHint] = useState(false);
  const [storageIssue, setStorageIssue] = useState(false);
  useEffect(() => {
    const change = () => {
      setPage(pageFromHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(s));
    } catch {
      setStorageIssue(true);
    }
  }, [s]);
  const q =
    s.mode === "Two-digit"
      ? twoDigitProblem(s.round, s.step, Number(s.answers[0]))
      : s.mode === "Tens"
        ? problem("Distributive", s.round, s.step, "only")
        : problem(
            s.mode === "Mixed" ? mixed[s.step % 5] : s.mode,
            s.round,
            s.step,
            s.tensPractice ? "mixed" : "none",
          );
  const topic = q.topic;
  const blanks = q.lines
    .flat()
    .filter(
      (item): item is Blank => typeof item !== "string" && "answer" in item,
    );
  const identification =
    s.mode === "Mixed" && s.step === 4 && s.round % 2 === 1;
  const completed = Math.min(5, s.step + Number(s.solved));
  const total = topics.reduce((n, t) => n + s.counts[t], 0);
  function clear() {
    setInvalidBlank(null);
    say("");
    showHint(false);
  }
  function start(mode: Mode) {
    set({
      ...s,
      round: s.round + 1,
      tensPractice: true,
      mode,
      step: 0,
      solved: false,
      answers: [],
    });
    clear();
    location.hash = "practice";
    window.scrollTo(0, 0);
  }
  function next() {
    set({
      ...s,
      tensPractice: true,
      step: s.step + 1,
      solved: false,
      answers: [],
    });
    clear();
  }
  function credit() {
    set({
      ...s,
      solved: true,
      counts: { ...s.counts, [topic]: s.counts[topic] + 1 },
    });
    clear();
  }
  function check(e: React.FormEvent) {
    e.preventDefault();
    if (s.solved) {
      next();
      return;
    }
    const index = blanks.findIndex(
      (blank, i) =>
        !s.answers[i]?.length || Number(s.answers[i]) !== blank.answer,
    );
    if (index < 0) {
      credit();
      return;
    }
    setInvalidBlank(index);
    const missing = !s.answers[index]?.length;
    say(
      missing
        ? "Fill in this blank to keep going."
        : "Try this blank again. " + (q.stepLabels?.[index] ?? q.hint),
    );
    document.getElementById("blank-" + index)?.focus();
  }
  const canResume =
    s.step < 5 &&
    (s.round > 0 || s.step > 0 || s.solved || s.answers.some(Boolean));
  const titles = {
    home: "Choose your practice",
    flashcards: "Times tables flashcards",
    practice: roundName(s.mode),
    guide: "Property guide",
    progress: "My progress",
  };
  let fieldIndex = 0;
  return (
    <>
      <header>
        <div className="top">
          <a className="brand" href="#home">
            <span className="mark" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
            Math Patch
          </a>
          <nav aria-label="Main navigation">
            {(["home", "guide", "progress"] as Page[]).map((p, i) => (
              <a
                key={p}
                href={"#" + p}
                aria-current={page === p ? "page" : undefined}
              >
                {["Home", "Property guide", "My progress"][i]}
              </a>
            ))}
          </nav>
          <span className="grade">Grade 3</span>
        </div>
      </header>
      <main>
        <section className={page === "home" ? "banner home-banner" : "banner"}>
          <div>
            <div className="eyebrow">
              <span className="shortline" />
              MATH WORKSHOP
            </div>
            <h1>{titles[page]}</h1>
            <p>
              {page === "home"
                ? "Pick a skill, practice your times tables, or try a mix of properties."
                : page === "practice"
                  ? "Explore math properties, one problem at a time."
                  : page === "guide"
                    ? "Pick a property to read about and practice."
                    : page === "flashcards"
                      ? "Say the answer, then check it. Save tricky facts for another try."
                      : "See the problems you’ve solved on this device."}
            </p>
            {page === "home" && (
              <div className="home-actions">
                {canResume && (
                  <a className="btn primary" href="#practice">
                    Resume {roundName(s.mode).toLowerCase()} · {s.step + 1} of 5
                  </a>
                )}
                {(!canResume || s.mode !== "Mixed") && (
                  <button
                    className={canResume ? "" : "primary"}
                    onClick={() => start("Mixed")}
                  >
                    Start mixed practice
                  </button>
                )}
                <a className="btn" href="#flashcards">
                  Times tables flashcards
                </a>
              </div>
            )}
          </div>
          <img src="/blocks.svg" alt="" className="art" />
        </section>
        {storageIssue && (
          <p role="status">
            Progress can only be kept while this page is open.
          </p>
        )}
        {page === "home" && (
          <section aria-labelledby="rounds-heading" className="round-picker">
            <h2 id="rounds-heading">Practice by skill</h2>
            <div className="round-grid">
              {roundCards.map((card) => (
                <button
                  type="button"
                  key={card.mode}
                  className={`round-card ${card.tone}`}
                  onClick={() =>
                    canResume && s.mode === card.mode
                      ? (location.hash = "practice")
                      : start(card.mode)
                  }
                  aria-label={`${canResume && s.mode === card.mode ? "Resume" : "Start"} ${card.title.toLowerCase()} round`}
                >
                  <span className="round-example" aria-hidden="true">
                    {card.example}
                  </span>
                  <span className="round-copy">
                    <strong>{card.title}</strong>
                    <span>
                      {canResume && s.mode === card.mode
                        ? `Continue at problem ${s.step + 1} of 5`
                        : card.detail}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}
        {page === "flashcards" && <Flashcards />}
        {page === "practice" &&
          (s.step === 5 ? (
            <section className="card summary">
              <Icon name="flag" />
              <h2>Round complete!</h2>
              <p>You solved all five problems.</p>
              <button className="primary" onClick={() => start(s.mode)}>
                Play another round
              </button>
            </section>
          ) : (
            <div className="layout">
              <section className="card problem">
                <div className="meta">
                  <span className="pill">
                    {identification ? "Name the property" : topic + " property"}
                  </span>
                  <span className="count">Problem {s.step + 1} of 5</span>
                </div>
                <h2>{identification ? "Which property is this?" : q.title}</h2>
                <p className="sub">
                  {identification
                    ? "Choose the property that explains this equation."
                    : q.intro}
                </p>
                {q.area ? (
                  <div
                    className="model area-model"
                    role="img"
                    aria-label={`Rectangle with ${q.area.factor} rows and ${q.area.tens + q.area.ones} columns, split into ${q.area.tens} columns and ${q.area.ones} columns.`}
                  >
                    <span>{q.area.factor} rows</span>
                    <div
                      className="area-pieces"
                      style={{
                        gridTemplateColumns: `minmax(44px, ${q.area.tens}fr) minmax(44px, ${q.area.ones}fr)`,
                      }}
                    >
                      <span>{q.area.tens}</span>
                      <span>{q.area.ones}</span>
                    </div>
                  </div>
                ) : q.array ? (
                  <ArrayModel parts={q.array} unit={q.arrayUnit} />
                ) : (
                  <div className="model bigmath">
                    {q.stepLabels ? (
                      <span className="regroup-model">
                        {q.model.split(" = ").map((expression, i) => (
                          <React.Fragment key={i}>
                            {i > 0 && <span>=</span>}
                            <span>{expression}</span>
                          </React.Fragment>
                        ))}
                      </span>
                    ) : identification ? (
                      "8 + 0 = 8"
                    ) : (
                      q.model
                    )}
                  </div>
                )}
                <form onSubmit={check}>
                  {identification ? (
                    <div className="choices">
                      {topics.map((t) => (
                        <button
                          key={t}
                          type="button"
                          disabled={s.solved}
                          onClick={() =>
                            t === topic
                              ? credit()
                              : say("Think about what adding zero does.")
                          }
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <>
                      {!q.stepLabels && (
                        <p className="question">Fill in the missing numbers</p>
                      )}
                      {q.lines.map((line, i) => (
                        <React.Fragment key={i}>
                          {q.stepLabels && (
                            <label
                              className="step-label"
                              htmlFor={`blank-${i}`}
                            >
                              {q.stepLabels[i]}
                            </label>
                          )}
                          <div className="eq">
                            {line.map((item, j) => {
                              if (typeof item === "string")
                                return <span key={j}>{item}</span>;
                              if ("fromBlank" in item)
                                return (
                                  <span key={j} className="carried-answer">
                                    {s.answers[item.fromBlank] ||
                                      "step 1 answer"}
                                  </span>
                                );
                              const n = fieldIndex++;
                              return (
                                <input
                                  className="blank"
                                  key={j}
                                  id={"blank-" + n}
                                  aria-label={item.label}
                                  aria-invalid={invalidBlank === n || undefined}
                                  aria-describedby={
                                    invalidBlank === n
                                      ? "answer-feedback"
                                      : undefined
                                  }
                                  placeholder="?"
                                  inputMode="numeric"
                                  autoComplete="off"
                                  pattern="[0-9]*"
                                  maxLength={3}
                                  readOnly={s.solved}
                                  value={s.answers[n] || ""}
                                  onChange={(e) => {
                                    const value = e.target.value;
                                    if (!/^\d*$/.test(value)) return;
                                    const answers = [...s.answers];
                                    while (answers.length <= n)
                                      answers.push("");
                                    answers[n] = value;
                                    set({ ...s, answers });
                                    setInvalidBlank(null);
                                    say("");
                                  }}
                                />
                              );
                            })}
                          </div>
                        </React.Fragment>
                      ))}
                    </>
                  )}
                  <div
                    id="answer-feedback"
                    className="feedback"
                    aria-live="polite"
                  >
                    {s.solved
                      ? "That’s right! " +
                        (identification
                          ? "Adding zero keeps the number the same."
                          : q.explanation)
                      : message}
                  </div>
                  {hint && !s.solved && (
                    <div className="feedback">
                      {identification ? "The number stays the same." : q.hint}
                    </div>
                  )}
                  <div className="actions">
                    <button
                      type="button"
                      onClick={() => showHint(!hint)}
                      disabled={s.solved}
                      aria-expanded={hint}
                    >
                      <Icon name="bulb" />
                      {hint ? "Hide hint" : "Get a hint"}
                    </button>
                    {(!identification || s.solved) && (
                      <button className="primary">
                        <Icon name="check" />
                        {s.solved
                          ? s.step === 4
                            ? "Finish round"
                            : "Next problem"
                          : "Check answer"}
                      </button>
                    )}
                  </div>
                </form>
              </section>
              <aside className="rail">
                <section className="card">
                  <div className="sidehead">
                    <span className="iconbox">
                      <Icon name="flag" />
                    </span>
                    <h3>This round</h3>
                  </div>
                  <div className="track" aria-hidden="true">
                    {mixed.map((_, i) => (
                      <i key={i} className={i < completed ? "on" : ""} />
                    ))}
                  </div>
                  <div className="sessionfoot">
                    <span>{completed} of 5 solved</span>
                    <strong>{completed * 20}%</strong>
                  </div>
                </section>
                <section className="card note">
                  <div className="sidehead">
                    <span className="iconbox">
                      <Icon name="book" />
                    </span>
                    <h3>Strategy note</h3>
                  </div>
                  <p>{guides[topic].tip}</p>
                  <div className="sample">{guides[topic].example}</div>
                </section>
              </aside>
            </div>
          ))}
        {page === "practice" && (
          <a className="round-return" href="#home">
            Choose another round
          </a>
        )}
        {focusedModes.map((mode) => {
          if (page !== "guide") return null;
          const round = focusedRounds[mode];
          return (
            <section className="card focused-section" key={mode}>
              <div>
                <h3>{round.title}</h3>
                <p className="sub">{round.description}</p>
              </div>
              <button onClick={() => start(mode)}>{round.button}</button>
            </section>
          );
        })}
        {page === "guide" && (
          <section className="grid">
            {topics.map((t) => (
              <article key={t} className="card">
                <span className="pill">{t} property</span>
                <h2>{guides[t].title}</h2>
                <p>{guides[t].tip}</p>
                <div className="sample">{guides[t].example}</div>
                <button onClick={() => start(t)}>Start practice round</button>
              </article>
            ))}
          </section>
        )}
        {page === "progress" && (
          <section className="card progress">
            <div className="sidehead">
              <span className="iconbox">
                <Icon name="flag" />
              </span>
              <h3>Practice so far</h3>
            </div>
            <p className="stats">{total} solved</p>
            {topics.map((t) => (
              <div className="progressrow" key={t}>
                <span>{t} property</span>
                <strong>{s.counts[t]}</strong>
              </div>
            ))}
            <button className="primary" onClick={() => start("Mixed")}>
              Start a mixed round
            </button>
          </section>
        )}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
