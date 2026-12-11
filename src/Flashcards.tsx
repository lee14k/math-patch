import { useEffect, useState } from "react";

const tables = Array.from({ length: 12 }, (_, i) => i + 1);
type Table = number | "mixed";
type Fact = [number, number];
type Deck = {
  table: Table;
  cards: Fact[];
  index: number;
  revealed: boolean;
  review: Fact[];
};
const key = "math-patch-flashcards-v1";

function shuffled<T>(items: T[]) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function makeDeck(table: Table): Deck {
  const factors = shuffled(tables);
  const cards: Fact[] = shuffled(tables).map((n, i) => [
    table === "mixed" ? factors[i] : table,
    n,
  ]);
  return { table, cards, index: 0, revealed: false, review: [] };
}

function isFact(fact: unknown): fact is Fact {
  return (
    Array.isArray(fact) &&
    fact.length === 2 &&
    fact.every((n) => tables.includes(n))
  );
}

function restore(): Deck | null {
  try {
    const d = JSON.parse(localStorage.getItem(key) || "null");
    if (
      d &&
      (d.table === "mixed" || tables.includes(d.table)) &&
      Array.isArray(d.cards) &&
      d.cards.length > 0 &&
      d.cards.length <= 12 &&
      d.cards.every(isFact) &&
      Number.isInteger(d.index) &&
      d.index >= 0 &&
      d.index <= d.cards.length &&
      typeof d.revealed === "boolean" &&
      Array.isArray(d.review) &&
      d.review.length <= d.index &&
      d.review.every(isFact)
    )
      return d;
  } catch {
    /* A new deck also works without browser storage. */
  }
  return null;
}

export default function Flashcards() {
  const [deck, setDeck] = useState(restore);
  const [choosingTable, setChoosingTable] = useState(false);
  function startTable(table: Table) {
    setDeck(makeDeck(table));
    setChoosingTable(false);
  }
  useEffect(() => {
    try {
      if (deck) localStorage.setItem(key, JSON.stringify(deck));
      else localStorage.removeItem(key);
    } catch {
      /* Keep playing in memory when storage is unavailable. */
    }
  }, [deck]);

  if (!deck || choosingTable)
    return (
      <section className="card flash-workspace">
        <h2>Choose a table</h2>
        <p className="sub">Each set has 12 shuffled cards.</p>
        {deck && deck.index < deck.cards.length && (
          <button className="keep-deck" onClick={() => setChoosingTable(false)}>
            Continue{" "}
            {deck.table === "mixed"
              ? "mixed tables"
              : `the ${deck.table} times table`}{" "}
            · Card {deck.index + 1} of {deck.cards.length}
          </button>
        )}
        <div className="table-picker">
          {tables.map((n) => (
            <button
              key={n}
              onClick={() => startTable(n)}
              aria-label={`Practice the ${n} times table`}
            >
              {n}×
            </button>
          ))}
        </div>
        <button className="primary" onClick={() => startTable("mixed")}>
          Mix all tables
        </button>
      </section>
    );

  const title =
    deck.table === "mixed" ? "Mixed tables" : `${deck.table} times table`;
  const fact = deck.cards[deck.index];
  function advance(again: boolean) {
    setDeck((current) => {
      if (!current?.revealed) return current;
      return {
        ...current,
        index: current.index + 1,
        revealed: false,
        review: again
          ? [...current.review, current.cards[current.index]]
          : current.review,
      };
    });
  }
  return (
    <section className="card flash-workspace">
      <div className="meta">
        <span className="pill">{title}</span>
        <button onClick={() => setChoosingTable(true)}>Change table</button>
      </div>
      {fact ? (
        <div aria-live="polite">
          <p className="flash-count">
            Card {deck.index + 1} of {deck.cards.length}
          </p>
          <div className="flash-face">
            <strong>
              {fact[0]} × {fact[1]} = {deck.revealed ? fact[0] * fact[1] : "?"}
            </strong>
            {deck.revealed ? (
              <p>Did you remember this fact?</p>
            ) : (
              <button
                className="primary"
                onClick={() => setDeck({ ...deck, revealed: true })}
              >
                Show answer
              </button>
            )}
          </div>
          {deck.revealed && (
            <div className="flash-actions">
              <button onClick={() => advance(true)}>Review later</button>
              <button className="primary" onClick={() => advance(false)}>
                Got it
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="flash-summary" aria-live="polite">
          <h2>Set complete!</h2>
          <p>
            {deck.review.length
              ? `You marked ${deck.review.length} of ${deck.cards.length} for another try.`
              : "You remembered every card in this set."}
          </p>
          <div className="flash-actions">
            {deck.review.length > 0 && (
              <button
                className="primary"
                onClick={() =>
                  setDeck({
                    ...deck,
                    cards: shuffled(deck.review),
                    index: 0,
                    revealed: false,
                    review: [],
                  })
                }
              >
                Review marked cards
              </button>
            )}
            <button onClick={() => setDeck(makeDeck(deck.table))}>
              Shuffle a new set
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
