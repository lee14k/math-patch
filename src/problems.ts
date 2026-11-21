export const topics = [
  "Distributive",
  "Commutative",
  "Associative",
  "Identity",
] as const;
export type Topic = (typeof topics)[number];
export const guides: Record<
  Topic,
  { title: string; tip: string; example: string }
> = {
  Distributive: {
    title: "Break it apart",
    tip: "Split one factor into two parts. Multiply each part, then add the two products.",
    example: "6 × 5 = (6 × 3) + (6 × 2)",
  },
  Commutative: {
    title: "Swap the order",
    tip: "Switch the two numbers when you add or multiply. The total stays the same.",
    example: "3 × 4 = 4 × 3",
  },
  Associative: {
    title: "Change the groups",
    tip: "When adding or multiplying three numbers, you can group a different pair first.",
    example: "(2 + 3) + 4 = 2 + (3 + 4)",
  },
  Identity: {
    title: "Keep the number",
    tip: "Add zero or multiply by one. You end up with the number you started with.",
    example: "7 + 0 = 7   ·   7 × 1 = 7",
  },
};
export type Blank = { label: string; answer: number };
export type Problem = {
  topic: Topic;
  title: string;
  intro: string;
  model: string;
  array?: [number, number, number];
  lines: (string | Blank)[][];
  hint: string;
  explanation: string;
};
const blank = (label: string, answer: number): Blank => ({ label, answer });
export function problem(topic: Topic, round: number, step: number): Problem {
  const seed = round * 5 + step;
  const a = [9, 6, 8, 4, 7, 5, 3, 8, 6, 7, 4][seed % 11];
  const b = 2 + (seed % 3),
    c = 2 + ((seed * 3) % 5);
  const add = step % 2 === 1;
  const op = add ? "+" : "×";
  const calc = (x: number, y: number) => (add ? x + y : x * y);
  const result = calc(a, b);
  if (topic === "Distributive") {
    const total = a * (b + c);
    return {
      topic,
      title: "Break apart " + a + " × " + (b + c),
      intro: "Use the two parts of the array to fill in the blanks.",
      model: "",
      array: [a, b, c],
      lines: [
        [
          a + " × " + (b + c) + " = (" + a + " × " + b + ") + (" + a + " × ",
          blank("Rows in the second part", c),
          ")",
        ],
        [
          "= ",
          blank("First product", a * b),
          " + ",
          blank("Second product", a * c),
          " = ",
          blank("Total number of dots", total),
        ],
      ],
      hint:
        "Count the gold rows for the first blank. Each row has " +
        a +
        " dots. Count by " +
        a +
        "s to find each part.",
      explanation:
        a * b +
        " + " +
        a * c +
        " = " +
        total +
        ". Both parts together make the whole array.",
    };
  }
  if (topic === "Commutative")
    return {
      topic,
      title: "Swap the numbers",
      intro: "Switch the order and find the total.",
      model: a + " " + op + " " + b,
      lines: [
        [
          a + " " + op + " " + b + " = ",
          blank("First number after swapping", b),
          op,
          blank("Second number after swapping", a),
          " = ",
          blank("Total", result),
        ],
      ],
      hint:
        "Start with " +
        b +
        ", then use " +
        a +
        ". The operation stays the same.",
      explanation: "Both orders give " + result + ".",
    };
  if (topic === "Associative") {
    const x = 2 + (seed % 3),
      y = 2,
      z = 3,
      total = calc(calc(x, y), z);
    return {
      topic,
      title: "Regroup the numbers",
      intro:
        "Keep the numbers in order. Work out the pair in parentheses first.",
      model:
        "(" +
        x +
        " " +
        op +
        " " +
        y +
        ") " +
        op +
        " " +
        z +
        " = " +
        x +
        " " +
        op +
        " (" +
        y +
        " " +
        op +
        " " +
        z +
        ")",
      lines: [
        [
          x + " " + op + " ",
          blank("Value of the new pair", calc(y, z)),
          " = ",
          blank("Total", total),
        ],
      ],
      hint: "Work out " + y + " " + op + " " + z + " first.",
      explanation: "Either grouping gives " + total + ".",
    };
  }
  return {
    topic,
    title: "Keep the same number",
    intro: "Fill in the number that keeps the total the same.",
    model: add ? "Add nothing" : "Make one equal group",
    lines: [
      [a + " " + op + " ", blank("Identity number", add ? 0 : 1), " = " + a],
    ],
    hint: add
      ? "Think about adding an empty group."
      : "How many groups of " + a + " do you need to get " + a + "?",
    explanation: add
      ? "Adding zero keeps " + a + " the same."
      : "One group of " + a + " has " + a + ".",
  };
}
