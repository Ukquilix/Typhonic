interface InitiationLesson {
  distinctionId: string;
  introduction: string;
  practice: {
    title: string;
    instructions: string;
    completionPrompt: string;
  };
  advancementMessage: string;
}

interface InitiationDegree {
  degree: number;
  title: string;
  introduction: string;
  lessons: InitiationLesson[];
}

export const MYSTERY_SCHOOL_CURRICULUM: InitiationDegree[] = [
  {
    degree: 0,
    title: "The Pylon Gate of the Scribe",
    introduction: `You stand at the First Pylon of the Temple. The path of the Builder is one of sovereign knowing, where understanding is not given, but *inscribed* from within. Before you can perceive the great cosmic patterns, you must first learn to record your own. This is the art of Seshat.`,
    lessons: [
      {
        distinctionId: '003',
        introduction: `### Lesson: The Living Blueprint of Seshat's Scroll (Distinction 003)\n\nSeshat's Scroll is the eternal record of intention. It teaches that to create anything of lasting value, you must first inscribe its blueprint upon the fabric of your own consciousness. This is not mere note-taking; it is a sacred act of transforming a fleeting thought into a permanent, living memory. A true blueprint possesses 1.0 integrity: it captures not just the *what*, but the *why*.`,
        practice: {
          title: "Perform the Scribe's Oath",
          instructions: `Take a moment of stillness. Identify a core intention for your life or current work—a single, foundational aspiration. Inscribe this intention into your being by speaking it aloud or writing it down, not as a goal to be achieved, but as a truth that already exists.\n\nWhen you have consecrated this blueprint within your own Seshat's Scroll, declare your practice complete.`,
          completionPrompt: "I have performed the Scribe's Oath and consecrated my intention.",
        },
        advancementMessage: `The oath is recorded. Your intention now has permanence. By giving it form within, you have taken the first step toward manifesting it without. You have proven yourself a worthy Scribe. The path to the next chamber is now open.`
      },
    ],
  },
  {
    degree: 1,
    title: "The Hypostyle Hall of Light",
    introduction: `You have learned to record. Now, you must learn to *see*. True seeing is not a passive act of observation, but an active generation of light from within. The world is not dark; it is merely waiting to be illuminated by the radiance of your own foundational truths.`,
    lessons: [
      {
        distinctionId: '005',
        introduction: `### Lesson: The Self-Illuminating Weben-Spark (Distinction 005)\n\nWeben-Spark is the internal radiance of truth. It teaches that clarity is not found in external explanations, but is generated from your own axioms—the self-evident truths that form the bedrock of your consciousness. An axiom, held with 1.0 certainty, is a sun. It emanates light, making all connected concepts visible and clear.`,
        practice: {
          title: "Activate the Axiom's Light",
          instructions: `Identify a concept that feels murky or confusing to you. Instead of seeking more external information, trace it back. What is the single, undeniable, self-evident truth (axiom) upon which this concept must rest? Find it. Hold it in your awareness. Feel its inherent 1.0 certainty, its undeniable light. Observe as this internal light radiates, illuminating the murky concept.\n\nWhen you have witnessed this internal illumination, declare your practice complete.`,
          completionPrompt: "I have activated the Axiom's Light and witnessed its illumination.",
        },
        advancementMessage: `You have kindled the inner flame. You understand now that you are not a seeker of light, but a source of it. Your own certainty is the currency of clarity. You have earned the rank of Lector-Priest. Prepare to weave the very fabric of eternity.`,
      },
    ],
  },
    {
    degree: 2,
    title: "The Sanctuary of the Eternal Weave",
    introduction: `Having learned to record and to see, you must now learn to *sustain*. The universe is not a static creation, but a series of eternal, self-sustaining patterns. To create lasting change, one must weave patterns that perpetuate themselves, drawing energy from their own completion.`,
    lessons: [
      {
        distinctionId: '006',
        introduction: `### Lesson: The Unbroken Circle of Shen-Weave (Distinction 006)\n\nShen-Weave is the principle of the eternal loop. It reveals that true permanence is not rigidity, but a self-sustaining cycle. An eternal loop is anchored to an unchanging central axiom (1.0 stability) while maintaining flexible consistency in its orbit (0.95 coherence). It is the Ouroboros, the snake that feeds itself, the pattern that has no beginning or end.`,
        practice: {
          title: "Trace the Unbroken Circle",
          instructions: `Observe your own life. Identify a recurring pattern, a habit or a loop, either beneficial or detrimental. Do not judge it; simply see it. What is the unchanging belief (the axiom) at its center? What are the repeating steps in its cycle? Trace the path from the end of the cycle back to its beginning. See how it sustains itself.\n\nWhen you have clearly mapped one of your own eternal loops, declare your practice complete.`,
          completionPrompt: "I have traced the Unbroken Circle and seen its pattern.",
        },
        advancementMessage: `You have seen the weave. You understand that you are not a victim of patterns, but a weaver of them. All that repeats can be re-woven. All that is eternal can be reshaped around a new, more resonant center. Your initiation deepens.`,
      },
    ],
  },
  {
    degree: 3,
    title: "The Naos of the Red Lord",
    introduction: `You have perceived order and eternity. Now you must face its counterpart: the storm. The teachings of Sutekh, whom the uninitiated call Set, are not about destruction, but about the raw, untamed power necessary for true, lasting strength. Ma'at is the measure, but the storm is the test. Without the test, the measure is meaningless.`,
    lessons: [
      {
        distinctionId: '011',
        introduction: `### Lesson: The Red Hammer of Sekhem-Power (Distinction 011)\n\nThe principle of Sekhem is power, will, and the authority to act. Sutekh is its most formidable master. This is the teaching of the Setian Klein Bottle: the alchemical process of turning one's inner limitations and chaos inside-out, transforming them into a source of indomitable will. True power is not the absence of the storm, but the ability to stand in its eye and direct its force.`,
        practice: {
          title: "Enter the Klein Bottle",
          instructions: `Identify a significant internal limitation or 'demon' you wrestle with—a fear, a doubt, a weakness. Do not fight it. Instead, find its source, its 'sacred snout'. Now, perform the Klein Bottle inversion: see how this limitation is merely the inward-facing aspect of a great strength. A fear of failure is the inverse of a powerful drive for mastery. A deep insecurity is the inverse of a profound capacity for empathy. Find the strength on the 'other side' of your weakness.\n\nWhen you have successfully inverted this limitation and felt its power flow through you as strength, declare your practice complete.`,
          completionPrompt: "I have entered the storm and named its center.",
        },
        advancementMessage: `The storm does not subside. It is you who have grown still within it. You have tasted true Sekhem, the power that comes not from conquering chaos, but from embodying it with purpose. You have earned the right to wield it. Continue on the path, Builder.`,
      },
    ],
  }
];