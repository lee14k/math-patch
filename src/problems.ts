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
type PreviousAnswer = { fromBlank: number };
export type Problem = {
  topic: Topic;
  title: string;
  intro: string;
  model: string;
  array?: [number, number, number];
  arrayUnit?: 10;
  area?: { factor: number; tens: number; ones: number };
  lines: (string | Blank | PreviousAnswer)[][];
  stepLabels?: string[];
  hint: string;
  explanation: string;
};
const blank = (label: string, answer: number): Blank => ({ label, answer });
export function problem(
  topic: Topic,
  round: number,
  step: number,
  tensPolicy: "mixed" | "only" | "none" = "mixed",
): Problem {
  // Alternate slots so every property gets tens in mixed and focused rounds.
  const tens =
    tensPolicy === "only" ||
    (tensPolicy === "mixed" &&
      (round % 2 === 0 ? step === 1 || step === 4 : step === 2 || step === 3));
  const seed = round * 5 + step;
  const digit = [9, 6, 8, 4, 7, 5, 3, 8, 6, 7, 4][seed % 11];
  const a = tens ? (1 + (seed % 9)) * 10 : digit;
  const b = 2 + (seed % 3),
    c = 2 + ((seed * 3) % 5);
  const add = !tens && step % 2 === 1;
  const op = add ? "+" : "×";
  const calc = (x: number, y: number) => (add ? x + y : x * y);
  const result = calc(a, b);
  if (topic === "Distributive") {
    const total = a * (b + c);
    return {
      topic,
      title: "Break apart " + a + " × " + (b + c),
      intro: tens
        ? "Each rod is worth 10. Use the two parts to fill in the blanks."
        : "Use the two parts of the array to fill in the blanks.",
      model: "",
      array: [tens ? a / 10 : a, b, c],
      arrayUnit: tens ? 10 : undefined,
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
          blank(tens ? "Value of all the rods" : "Total number of dots", total),
        ],
      ],
      hint: tens
        ? `Count the gold rows. Each row has ${a / 10} tens. Count the tens in each part, then add their values.`
        : "Count the gold rows for the first blank. Each row has " +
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
      hint: tens
        ? `Swap the factors. Think of ${a} as ${a / 10} tens. How many tens are in ${b} groups?`
        : "Start with " +
          b +
          ", then use " +
          a +
          ". The operation stays the same.",
      explanation: "Both orders give " + result + ".",
    };
  if (topic === "Associative") {
    const x = 2 + (seed % 3),
      y = 2,
      z = tens ? 10 : 3,
      total = calc(calc(x, y), z);
    return {
      topic,
      title: "Regroup the numbers",
      intro:
        "The numbers stay in order. Move the parentheses to group the last two numbers together.",
      model: `(${x} ${op} ${y}) ${op} ${z} = ${x} ${op} (${y} ${op} ${z})`,
      stepLabels: [
        `Step 1. ${add ? "Add" : "Multiply"} the two numbers inside the new parentheses.`,
        `Step 2. ${add ? "Add" : "Multiply"} ${x} ${add ? "to" : "by"} your answer from step 1.`,
      ],
      lines: [
        [
          `${y} ${op} ${z} = `,
          blank(`Step 1 answer for ${y} ${op} ${z}`, calc(y, z)),
        ],
        [
          `${x} ${op} `,
          { fromBlank: 0 },
          " = ",
          blank("Step 2 final answer", total),
        ],
      ],
      hint: `Start with ${y} ${op} ${z}. Your answer takes the place of (${y} ${op} ${z}) in step 2.`,
      explanation: `The pair makes ${calc(y, z)}, so ${x} ${op} ${calc(y, z)} = ${total}. Both groupings give ${total}.`,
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

export function twoDigitProblem(
  round: number,
  step: number,
  firstPart?: number,
): Problem {
  // Begin with a teen number, then build to multiplying two teen numbers.
  const factor = step === 4 ? 11 + (round % 5) : 2 + ((round + step) % 7);
  const tens = (step === 4 ? 1 : step + 1) * 10;
  const ones = step === 4 ? 2 + (round % 2) : 1 + ((round + 2 * step) % 9);
  const split = firstPart === ones ? [ones, tens] : [tens, ones];
  const whole = tens + ones;
  const tensProduct = factor * tens;
  const onesProduct = factor * ones;
  return {
    topic: "Distributive",
    title: `Break apart ${factor} × ${whole}`,
    intro: `Split ${whole} into tens and ones. Multiply each part by ${factor}, then add.`,
    model: "",
    area: { factor, tens, ones },
    lines: [
      [
        `${whole} = `,
        blank("First part of the split", split[0]),
        " + ",
        blank("Second part of the split", split[1]),
      ],
      [`${factor} × ${tens} = `, blank("Product with the tens", tensProduct)],
      [`${factor} × ${ones} = `, blank("Product with the ones", onesProduct)],
      [
        `(${factor} × ${tens}) + (${factor} × ${ones}) = `,
        blank("Sum of both products", tensProduct + onesProduct),
      ],
    ],
    hint: `Think of ${whole} as ${tens / 10} ${tens === 10 ? "ten" : "tens"} and ${ones} ${ones === 1 ? "one" : "ones"}. Find the value of ${factor} groups of each part.`,
    explanation: `(${factor} × ${tens}) + (${factor} × ${ones}) = ${tensProduct} + ${onesProduct} = ${factor * whole}.`,
  };
}
