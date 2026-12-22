import type { ScenarioTemplate } from '../types/game';

export const academicScenario: ScenarioTemplate = {
  id: 'academic-three-exams',
  category: 'academic',
  title: 'Three Exams, 48 Hours',
  introLine:
    'The syllabus sits open under a flickering lamp. Three exams crowd the same horizon, and the clock does not negotiate.',
  objectiveLabel: 'Exam Readiness',
  intendedProgress: 100,
  startingResources: {
    time: 70,
    energy: 72,
    stability: 68,
  },
  events: [
    {
      turn: 1,
      title: 'The Triage Hour',
      description:
        'Three textbooks stare back from the desk. You cannot master every page before the bell rings.',
      actions: [
        {
          id: 'a1-triage',
          label: 'Map high-weight topics for each exam',
          description: 'Spend forty focused minutes separating core from fluff.',
          outcomeText:
            'The fog breaks. Half the panic was not knowing where to aim.',
          delta: { time: -7, energy: -4, stability: 7 },
          progressDelta: 12,
          tags: { boundary: 1 },
          delayedEffect: {
            targetTurn: 3,
            label: 'Clear study map',
            message:
              'From Turn 1: Your triage list saved an entire evening of blind cramming.',
            delta: { time: 5, stability: 5 },
            progressDelta: 6,
          },
        },
        {
          id: 'a1-chapter-one',
          label: 'Start reading Chapter 1 cover to cover',
          description: 'Feels thorough, even if the clock is ticking hard.',
          outcomeText:
            'Neat highlighter lines everywhere — and two exams untouched.',
          delta: { time: -10, energy: -6, stability: -2 },
          progressDelta: 5,
          tags: { avoidance: 1, grind: 1 },
        },
        {
          id: 'a1-nap-reset',
          label: 'Drink water and reset for 25 minutes',
          description: 'Drop your heart rate before touching a single formula.',
          outcomeText:
            'You return steady instead of frantically skimming the same line.',
          delta: { time: -5, energy: 11, stability: 8 },
          progressDelta: 2,
          tags: { boundary: 1 },
        },
      ],
    },
    {
      turn: 2,
      title: 'The Missing Lecture Notes',
      description:
        'One key derivation is completely absent from your notebook, and the group chat is spiraling.',
      actions: [
        {
          id: 'a2-ask-classmate',
          label: 'Message a focused classmate directly',
          description: 'Trade your summary sheet for their clean derivation.',
          outcomeText:
            'Ten minutes later you have the proof and a calm study ally.',
          delta: { time: -5, energy: -3, stability: 5 },
          progressDelta: 11,
          tags: { risk: 1 },
        },
        {
          id: 'a2-derive-solo',
          label: 'Re-derive it from scratch alone',
          description: 'Slow and punishing, but you will never forget the steps.',
          outcomeText:
            'It clicks after an exhausting fight with the scratchpad.',
          delta: { time: -11, energy: -10, stability: -3 },
          progressDelta: 12,
          tags: { grind: 1 },
        },
        {
          id: 'a2-skip-hope',
          label: 'Skip it and hope it is not tested',
          description: 'Move to easier chapters that feel safer right now.',
          outcomeText:
            'Fast progress on easy ground, though a quiet dread lingers.',
          delta: { time: -4, energy: 3, stability: -5 },
          progressDelta: 4,
          tags: { avoidance: 1 },
        },
      ],
    },
    {
      turn: 3,
      title: 'Midnight Drift',
      description:
        'You have reread the same paragraph four times without absorbing a word. Coffee sits half-cold beside you.',
      actions: [
        {
          id: 'a3-active-recall',
          label: 'Switch to 30 minutes of blank-page recall',
          description: 'Close the notes and write everything from memory.',
          outcomeText:
            'Uncomfortable at first, then suddenly your brain wakes back up.',
          delta: { time: -7, energy: -6, stability: 4 },
          progressDelta: 13,
          tags: { risk: 1 },
        },
        {
          id: 'a3-all-night',
          label: 'Brew another cup and force two more hours',
          description: 'Refuse to stop until the chapter is finished.',
          outcomeText:
            'You check off two sections, though your eyes burn and thoughts blur.',
          delta: { time: -9, energy: -14, stability: -8 },
          progressDelta: 10,
          tags: { grind: 1 },
        },
        {
          id: 'a3-sleep-block',
          label: 'Lock in a real 90-minute sleep cycle',
          description: 'Protect memory consolidation before the morning rush.',
          outcomeText:
            'You lose clock time, yet wake up thinking in straight lines again.',
          delta: { time: -10, energy: 18, stability: 9 },
          progressDelta: 3,
          tags: { boundary: 1 },
        },
      ],
    },
    {
      turn: 4,
      title: 'Past Paper Shock',
      description:
        'Last year’s exam paper looks far sharper and trickier than the textbook examples.',
      actions: [
        {
          id: 'a4-timed-drill',
          label: 'Run one brutal timed mock problem',
          description: 'Feel the pressure now instead of inside the hall.',
          outcomeText:
            'You fumble the first step, spot the pattern, and lock it in.',
          delta: { time: -8, energy: -7, stability: 3 },
          progressDelta: 15,
          tags: { risk: 1 },
          delayedEffect: {
            targetTurn: 6,
            label: 'Exam instinct',
            message:
              'From Turn 4: That timed drill paid off — you recognize the exact question trap.',
            delta: { stability: 6 },
            progressDelta: 9,
          },
        },
        {
          id: 'a4-rewrite-notes',
          label: 'Color-code a cleaner cheat sheet',
          description: 'Feel organized while putting off the hard problems.',
          outcomeText:
            'The page looks like art, though the tricky questions remain unsolved.',
          delta: { time: -9, energy: -4, stability: 1 },
          progressDelta: 5,
          tags: { avoidance: 1 },
        },
        {
          id: 'a4-group-solve',
          label: 'Walk through it with a study partner',
          description: 'Split the blind spots and teach each other aloud.',
          outcomeText:
            'Explaining one step exposes two shortcuts you had missed.',
          delta: { time: -7, energy: -5, stability: 6 },
          progressDelta: 12,
          tags: { boundary: 1, risk: 1 },
        },
      ],
    },
    {
      turn: 5,
      title: 'Exam One Approaches',
      description:
        'Halfway mark. The first exam hall opens soon, and two more still wait behind it.',
      actions: [
        {
          id: 'a5-targeted-review',
          label: 'Review only your weakest 3 formulas',
          description: 'Surgical calm beats frantic page-flipping.',
          outcomeText:
            'You walk in knowing what matters most without frying your nerves.',
          delta: { time: -6, energy: -2, stability: 7 },
          progressDelta: 11,
          tags: { boundary: 1 },
        },
        {
          id: 'a5-cram-all',
          label: 'Cram every summary slide nonstop',
          description: 'Shove as much short-term recall in as humanly possible.',
          outcomeText:
            'Your head buzzes with fragments. You feel wired and brittle.',
          delta: { time: -8, energy: -13, stability: -9 },
          progressDelta: 12,
          tags: { grind: 1 },
          delayedEffect: {
            targetTurn: 7,
            label: 'Cramming crash',
            message:
              'From Turn 5: The non-stop cram finally hits — heavy fatigue drags your focus.',
            delta: { energy: -7, stability: -4 },
          },
        },
        {
          id: 'a5-walk-breathe',
          label: 'Walk outside and reset your breathing',
          description: 'Protect composure for the hour that actually counts.',
          outcomeText:
            'Steady hands, slower pulse. You feel present again.',
          delta: { time: -5, energy: 9, stability: 10 },
          progressDelta: 4,
          tags: { boundary: 1 },
        },
      ],
    },
    {
      turn: 6,
      title: 'Post-Exam Post-Mortem',
      description:
        'Exam One is done. Friends immediately start dissecting question four in the corridor.',
      actions: [
        {
          id: 'a6-walk-past',
          label: 'Skip the corridor panic and eat properly',
          description: 'Refuel for Exams Two and Three instead of replaying the past.',
          outcomeText:
            'Quiet lunch, clean slate. Half the room is still spiraling.',
          delta: { time: -5, energy: 14, stability: 8 },
          progressDelta: 4,
          tags: { boundary: 1 },
        },
        {
          id: 'a6-check-answers',
          label: 'Compare every answer on the spot',
          description: 'Scratch the itch of needing to know right now.',
          outcomeText:
            'You nailed two hard parts and missed one easy one. Your mood sinks.',
          delta: { time: -6, energy: -5, stability: -8 },
          progressDelta: 2,
          tags: { avoidance: 1 },
        },
        {
          id: 'a6-quick-pivot',
          label: 'Note one pacing lesson and pivot fast',
          description: 'Spend five minutes adjusting your plan, then move on.',
          outcomeText:
            'Clean transition. You enter Exam Two sharper than you started.',
          delta: { time: -4, energy: -3, stability: 4 },
          progressDelta: 11,
          tags: { risk: 1 },
        },
      ],
    },
    {
      turn: 7,
      title: 'The Second Wall',
      description:
        'Exam Two feels denser than the first, and the desk lamp casts long shadows across unfinished practice sets.',
      actions: [
        {
          id: 'a7-pattern-focus',
          label: 'Drill the 20% that covers 80% of marks',
          description: 'Accept imperfection and hunt high-leverage points.',
          outcomeText:
            'Pragmatic and fast. Your confidence finally stops sliding.',
          delta: { time: -8, energy: -7, stability: 5 },
          progressDelta: 14,
          tags: { risk: 1 },
        },
        {
          id: 'a7-brute-force',
          label: 'Grind through every remaining problem',
          description: 'Refuse to leave a single exercise unchecked.',
          outcomeText:
            'You cover vast ground, though your shoulders knot into stone.',
          delta: { time: -12, energy: -14, stability: -7 },
          progressDelta: 13,
          tags: { grind: 1 },
        },
        {
          id: 'a7-avoid-scroll',
          label: 'Take a "quick break" on your phone',
          description: 'Escape the pressure for just ten minutes.',
          outcomeText:
            'Ten turns into forty. The silence feels heavier afterwards.',
          delta: { time: -10, energy: 4, stability: -6 },
          progressDelta: 1,
          tags: { avoidance: 1 },
        },
      ],
    },
    {
      turn: 8,
      title: 'Late-Night Clarity',
      description:
        'Two exams down, one final boss left. Your notes suddenly feel smaller and more manageable.',
      actions: [
        {
          id: 'a8-teach-aloud',
          label: 'Explain the hardest topic aloud to an empty room',
          description: 'Catch every gap immediately by hearing your own words.',
          outcomeText:
            'Two shaky links snap straight into place.',
          delta: { time: -7, energy: -6, stability: 5 },
          progressDelta: 15,
          tags: { risk: 1 },
        },
        {
          id: 'a8-polish-margins',
          label: 'Reorganize every folder and PDF tab',
          description: 'Clean house to feel ahead of the chaos.',
          outcomeText:
            'Tidy desktop, unchanged mastery.',
          delta: { time: -6, energy: 2, stability: 1 },
          progressDelta: 3,
          tags: { avoidance: 1 },
        },
        {
          id: 'a8-early-bed',
          label: 'Stop at midnight and sleep properly',
          description: 'Trust the preparation already sitting in your head.',
          outcomeText:
            'Hardest discipline of the week — and maybe the smartest.',
          delta: { time: -6, energy: 15, stability: 10 },
          progressDelta: 6,
          tags: { boundary: 1 },
        },
      ],
    },
    {
      turn: 9,
      title: 'Final Paper Eve',
      description:
        'One last push separates you from closing the books completely.',
      actions: [
        {
          id: 'a9-full-sim',
          label: 'Skim solutions for three core templates',
          description: 'Lock in structure without burning fresh energy.',
          outcomeText:
            'Calm, repeatable moves ready for any twist.',
          delta: { time: -6, energy: -5, stability: 6 },
          progressDelta: 12,
          tags: { boundary: 1 },
        },
        {
          id: 'a9-deep-gamble',
          label: 'Master the one nightmare proof everyone fears',
          description: 'Big risk, huge upside if it shows up tomorrow.',
          outcomeText:
            'Brutal climb — but if that question lands, you own it.',
          delta: { time: -9, energy: -11, stability: -3 },
          progressDelta: 16,
          tags: { risk: 1, grind: 1 },
        },
        {
          id: 'a9-rest-prep',
          label: 'Pack your bag and decompress early',
          description: 'Arrive with a quiet mind instead of frantic eyes.',
          outcomeText:
            'You let go of controlling the final 5%. Relief settles in.',
          delta: { time: -4, energy: 10, stability: 9 },
          progressDelta: 5,
          tags: { boundary: 1 },
        },
      ],
    },
    {
      turn: 10,
      title: 'Pens Down',
      description:
        'The final bell rings across the hall. You step out into the open air, the 48-hour storm behind you.',
      actions: [
        {
          id: 'a10-reflect',
          label: 'Close the books and take a quiet walk',
          description: 'Let the sprint end instead of grading yourself forever.',
          outcomeText:
            'No matter the score, you came through it standing upright.',
          delta: { time: -2, energy: 10, stability: 10 },
          progressDelta: 8,
          tags: { boundary: 1 },
        },
        {
          id: 'a10-finish-strong',
          label: 'Double-check every final step until the last second',
          description: 'Squeeze every earned mark before handing in.',
          outcomeText:
            'You catch a tiny sign error with thirty seconds left on the clock.',
          delta: { time: -4, energy: -8, stability: 1 },
          progressDelta: 14,
          tags: { grind: 1, risk: 1 },
        },
        {
          id: 'a10-shut-out',
          label: 'Leave early and mute every group chat',
          description: 'Protect the calm you fought hard to keep.',
          outcomeText:
            'Silence feels surprisingly golden.',
          delta: { time: -1, energy: 8, stability: 7 },
          progressDelta: 3,
          tags: { avoidance: 1, boundary: 1 },
        },
      ],
    },
  ],
};
