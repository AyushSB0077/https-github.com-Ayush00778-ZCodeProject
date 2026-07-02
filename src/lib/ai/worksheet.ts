/**
 * Deterministic AI Worksheet Generator.
 *
 * No LLM, no API key — generates MCQ / fill-in-the-blank / short-answer /
 * design-challenge questions from the topic using curated templates. Stable,
 * offline, and instant. The "intelligence" is topic-aware templating plus a
 * seeded pseudo-random shuffle so output is reproducible per topic.
 */
import type { Worksheet, WorksheetQuestion, QuestionType } from "../types";

const uid = (n: number) => `q-${n}-${Math.random().toString(36).slice(2, 6)}`;

/** Tiny seeded PRNG (mulberry32) for reproducible output per topic. */
function seeded(seedStr: string) {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: T[], rnd: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Topic → concept map. Drives MCQ options and fill-in answers. */
interface TopicPack {
  keywords: string[];
  mcq: { prompt: string; options: string[]; answer: string }[];
  fills: { prompt: string; answer: string }[];
  shorts: string[];
  design: string;
}

const PACKS: Record<string, TopicPack> = {
  wind: {
    keywords: ["wind", "aero", "lift", "drag", "airfoil"],
    mcq: [
      {
        prompt: "Which two forces does a wind tunnel most directly measure on a model?",
        options: ["Lift and Drag", "Voltage and Current", "Mass and Volume", "Heat and Light"],
        answer: "Lift and Drag",
      },
      {
        prompt: "The shape of a wing cross-section is called its:",
        options: ["Airfoil", "Chord line", "Fuselage", "Empennage"],
        answer: "Airfoil",
      },
    ],
    fills: [
      { prompt: "The upward aerodynamic force on a wing is called ____.", answer: "lift" },
      { prompt: "Air resistance opposing forward motion is called ____.", answer: "drag" },
    ],
    shorts: [
      "Explain why increasing angle of attack beyond a critical point causes a stall.",
      "Describe how a wind tunnel helps engineers test wing designs safely.",
    ],
    design: "Design an airfoil cross-section that maximises lift at low airspeed. Label the chord, camber, leading edge and trailing edge.",
  },
  robotics: {
    keywords: ["robot", "servo", "motor", "sensor", "actuator"],
    mcq: [
      {
        prompt: "A component that converts electrical signals into physical motion is called a(n):",
        options: ["Actuator", "Sensor", "Microcontroller", "Resistor"],
        answer: "Actuator",
      },
      {
        prompt: "Which device detects an ultrasonic distance reading?",
        options: ["HC-SR04", "LED", "Servo", "Breadboard"],
        answer: "HC-SR04",
      },
    ],
    fills: [
      { prompt: "A motor that can rotate to a precise angle is a ____ motor.", answer: "servo" },
      { prompt: "The 'brain' of an Arduino robot is its ____.", answer: "microcontroller" },
    ],
    shorts: [
      "List three sensors and the physical quantity each one measures.",
      "Explain the difference between open-loop and closed-loop control with an example.",
    ],
    design: "Design a line-following robot. Draw its key components and describe how the sensors drive the motors to stay on the line.",
  },
  "3d": {
    keywords: ["3d", "print", "cad", "stl", "filament", "infill"],
    mcq: [
      {
        prompt: "Which file format is most commonly sent to a 3D printer slicer?",
        options: ["STL", "DOCX", "MP4", "CSV"],
        answer: "STL",
      },
      {
        prompt: "Infill percentage controls:",
        options: ["How solid the inside of a print is", "Print colour", "Bed temperature", "Layer height"],
        answer: "How solid the inside of a print is",
      },
    ],
    fills: [
      { prompt: "The material most FDM printers melt to build parts is ____.", answer: "filament" },
      { prompt: "Software that converts a 3D model into printer instructions is a ____.", answer: "slicer" },
    ],
    shorts: [
      "Explain the trade-off between high infill and print time.",
      "Why are supports sometimes needed, and how are they removed?",
    ],
    design: "Design a phone stand to be 3D printed. Specify its dimensions, infill and whether it needs support material, with reasoning.",
  },
  arduino: {
    keywords: ["arduino", "iot", "blink", "code", "gpio"],
    mcq: [
      {
        prompt: "Which function sets an Arduino digital pin to HIGH or LOW?",
        options: ["digitalWrite()", "analogRead()", "delay()", "pinState()"],
        answer: "digitalWrite()",
      },
      {
        prompt: "The default Arduino program structure has two functions: setup() and:",
        options: ["loop()", "main()", "run()", "start()"],
        answer: "loop()",
      },
    ],
    fills: [
      { prompt: "To pause execution for 1 second, use ____(1000).", answer: "delay" },
      { prompt: "Pins that can output PWM are marked with a ____ symbol.", answer: "~" },
    ],
    shorts: [
      "Explain what digitalWrite(13, HIGH) does and where pin 13 is located.",
      "Describe how to read a push-button and turn on an LED based on it.",
    ],
    design: "Design a smart streetlight using Arduino: it turns on when it gets dark and off at sunrise. List components and sketch the logic.",
  },
  steam: {
    keywords: ["steam", "design", "process", "introduction", "what"],
    mcq: [
      {
        prompt: "STEAM stands for Science, Technology, Engineering, Arts and:",
        options: ["Mathematics", "Medicine", "Music", "Mechanics"],
        answer: "Mathematics",
      },
      {
        prompt: "The engineering design process begins with:",
        options: ["Defining the problem", "Building a prototype", "Marketing", "Painting"],
        answer: "Defining the problem",
      },
    ],
    fills: [
      { prompt: "The 'A' in STEAM stands for ____.", answer: "Arts" },
      { prompt: "A first rough model built to test an idea is a ____.", answer: "prototype" },
    ],
    shorts: [
      "Give one real-world example where all five STEAM disciplines are used together.",
      "Why is the design process described as iterative?",
    ],
    design: "Design a solution to a problem in your school using the 5-step engineering design process. Show each step.",
  },
};

const GENERIC: TopicPack = {
  keywords: [],
  mcq: [
    {
      prompt: "Which step comes first when starting a new project?",
      options: ["Define the goal", "Build the final product", "Write the report", "Present results"],
      answer: "Define the goal",
    },
    {
      prompt: "A prototype is best described as:",
      options: ["An early test version", "The finished product", "A marketing poster", "A type of tool"],
      answer: "An early test version",
    },
  ],
  fills: [
    { prompt: "The subject of this worksheet is ____.", answer: "topic" },
    { prompt: "Testing an idea before finalising it is called ____.", answer: "prototyping" },
  ],
  shorts: [
    "Summarise the three most important ideas about this topic.",
    "Describe one real-world application of what you learned today.",
  ],
  design: "Design a project or product that applies the concepts from today's session. Sketch it and explain your choices.",
};

function pickPack(topic: string): TopicPack {
  const t = topic.toLowerCase();
  for (const key of Object.keys(PACKS)) {
    if (PACKS[key].keywords.some((k) => t.includes(k))) {
      return PACKS[key];
    }
  }
  return GENERIC;
}

/**
 * Generate a full worksheet: 2 MCQ, 2 fill-in-the-blank, 1 short answer,
 * 1 design challenge — covering all four question types from the spec.
 */
export function aiGenerateWorksheet(topic: string, classGrade: string): Worksheet {
  const pack = pickPack(topic);
  const rnd = seeded(`${topic}-${classGrade}`);

  const mcqs = shuffle(pack.mcq, rnd).slice(0, 2);
  const fills = shuffle(pack.fills, rnd).slice(0, 2);
  const shorts = shuffle(pack.shorts, rnd).slice(0, 1);

  const questions: WorksheetQuestion[] = [];
  let n = 0;
  mcqs.forEach((m) =>
    questions.push({
      id: uid(++n),
      type: "mcq" as QuestionType,
      prompt: m.prompt,
      options: shuffle(m.options, rnd),
      answer: m.answer,
      marks: 2,
    })
  );
  fills.forEach((f) =>
    questions.push({
      id: uid(++n),
      type: "fill",
      prompt: f.prompt,
      answer: f.answer,
      marks: 1,
    })
  );
  shorts.forEach((s) =>
    questions.push({
      id: uid(++n),
      type: "short",
      prompt: s,
      marks: 3,
    })
  );
  questions.push({
    id: uid(++n),
    type: "design",
    prompt: pack.design,
    marks: 5,
  });

  return {
    id: `ws-${Date.now().toString(36)}`,
    topic,
    classGrade,
    generatedAt: new Date().toISOString(),
    questions,
  };
}
