import type { ScenarioTemplate } from '../types/game';

export const academicScenario: ScenarioTemplate = {
  id: 'academic-three-exams',
  category: 'academic',
  title: 'Three Exams, 48 Hours',
  introLine:
    'Three textbooks are open on your desk and the syllabus is cooked. There is zero chance you finish everything tonight.',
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
        'Three textbooks are open on your desk and the syllabus is cooked. There is zero chance you finish everything tonight.',
      actions: [
        {
          id: 'a1-triage',
          label: 'Map high-weight topics first',
          description: 'Spend forty minutes separating core stuff from fluff.',
          outcomeText:
            'Panic drops fast. Turns out half the stress was just not having a plan.',
          delta: { time: -7, energy: -4, stability: 7 },
          progressDelta: 12,
          tags: { boundary: 1 },
          delayedEffect: {
            targetTurn: 3,
            label: 'Clear study map',
            message:
              'From Turn 1: Your triage list saved you from an entire night of blind cramming.',
            delta: { time: 5, stability: 5 },
            progressDelta: 6,
          },
        },
        {
          id: 'a1-chapter-one',
          label: 'Read Chapter 1 cover to cover',
          description: 'Feels productive, even though the clock is screaming.',
          outcomeText:
            'Aesthetic highlighter lines everywhere, and two whole exams untouched.',
          delta: { time: -10, energy: -6, stability: -2 },
          progressDelta: 5,
          tags: { avoidance: 1, grind: 1 },
        },
        {
          id: 'a1-nap-reset',
          label: 'Drink water and reset for 25 minutes',
          description: 'Lower your pulse before touching a single formula.',
          outcomeText:
            'You come back steady instead of rereading the same sentence five times.',
          delta: { time: -5, energy: 11, stability: 8 },
          progressDelta: 2,
          tags: { boundary: 1 },
        },
      ],
    },
    {
      turn: 2,
      title: 'Missing Lecture Notes',
      description:
        'One key derivation is straight up missing from your notebook, and the group chat is losing its mind.',
      actions: [
        {
          id: 'a2-ask-classmate',
          label: 'DM a focused classmate directly',
          description: 'Swap your summary sheet for their clean notes.',
          outcomeText:
            'Ten minutes later you have the proof and a chill study partner.',
          delta: { time: -5, energy: -3, stability: 5 },
          progressDelta: 11,
          tags: { risk: 1 },
        },
        {
          id: 'a2-derive-solo',
          label: 'Re-derive it solo from scratch',
          description: 'Slow and painful, though you will actually understand it.',
          outcomeText:
            'It finally clicks after an ugly fight with your scratchpad.',
          delta: { time: -11, energy: -10, stability: -3 },
          progressDelta: 12,
          tags: { grind: 1 },
        },
        {
          id: 'a2-skip-hope',
          label: 'Skip it and pray it is not tested',
          description: 'Jump to easier chapters that feel safer right now.',
          outcomeText:
            'Quick wins on easy stuff, mild dread sitting in the back of your head.',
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
        'You just read the same paragraph four times and absorbed zero words. Your coffee went cold an hour ago.',
      actions: [
        {
          id: 'a3-active-recall',
          label: 'Do 30 minutes of blank-page recall',
          description: 'Close the notes and write out everything from memory.',
          outcomeText:
            'Brutal for the first five minutes, then your brain suddenly wakes up.',
          delta: { time: -7, energy: -6, stability: 4 },
          progressDelta: 13,
          tags: { risk: 1 },
        },
        {
          id: 'a3-all-night',
          label: 'Brew more coffee and push two hours',
          description: 'Refuse to stop until the chapter is checked off.',
          outcomeText:
            'Two sections done, eyes burning, thoughts moving like dial-up internet.',
          delta: { time: -9, energy: -14, stability: -8 },
          progressDelta: 10,
          tags: { grind: 1 },
        },
        {
          id: 'a3-sleep-block',
          label: 'Lock in a real 90-minute nap',
          description: 'Let your brain actually save what you just studied.',
          outcomeText:
            'Less clock time, way sharper recall when you wake up.',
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
        'Last year exam paper is way meaner than the textbook examples. Classic.',
      actions: [
        {
          id: 'a4-timed-drill',
          label: 'Run one brutal timed mock problem',
          description: 'Take the L now instead of inside the exam hall.',
          outcomeText:
            'You botch step one, catch the trick, and lock the pattern in.',
          delta: { time: -8, energy: -7, stability: 3 },
          progressDelta: 15,
          tags: { risk: 1 },
          delayedEffect: {
            targetTurn: 6,
            label: 'Exam instinct',
            message:
              'From Turn 4: That timed drill paid off. You spotted the exact trap question.',
            delta: { stability: 6 },
            progressDelta: 9,
          },
        },
        {
          id: 'a4-rewrite-notes',
          label: 'Color-code a prettier cheat sheet',
          description: 'Look busy while avoiding the scary problems.',
          outcomeText:
            'Looks like a Pinterest board. Hard questions still unsolved.',
          delta: { time: -9, energy: -4, stability: 1 },
          progressDelta: 5,
          tags: { avoidance: 1 },
        },
        {
          id: 'a4-group-solve',
          label: 'Solve it together with a friend',
          description: 'Split blind spots and quiz each other out loud.',
          outcomeText:
            'Explaining one step uncovers two shortcuts you completely missed.',
          delta: { time: -7, energy: -5, stability: 6 },
          progressDelta: 12,
          tags: { boundary: 1, risk: 1 },
        },
      ],
    },
    {
      turn: 5,
      title: 'Exam One Starts Soon',
      description:
        'Halfway point. First exam hall opens soon, and two more are still waiting right behind it.',
      actions: [
        {
          id: 'a5-targeted-review',
          label: 'Check only your weakest 3 formulas',
          description: 'Stay surgical instead of panic-scrolling slides.',
          outcomeText:
            'You walk in knowing the core moves without frying your nerves.',
          delta: { time: -6, energy: -2, stability: 7 },
          progressDelta: 11,
          tags: { boundary: 1 },
        },
        {
          id: 'a5-cram-all',
          label: 'Cram every summary slide nonstop',
          description: 'Shove maximum short-term facts into your head.',
          outcomeText:
            'Your brain feels like 47 open browser tabs playing audio at once.',
          delta: { time: -8, energy: -13, stability: -9 },
          progressDelta: 12,
          tags: { grind: 1 },
          delayedEffect: {
            targetTurn: 7,
            label: 'Cramming crash',
            message:
              'From Turn 5: The nonstop cram finally hits. Heavy fatigue drags your focus.',
            delta: { energy: -7, stability: -4 },
          },
        },
        {
          id: 'a5-walk-breathe',
          label: 'Step outside and breathe for ten minutes',
          description: 'Keep your head clear for the hour that actually counts.',
          outcomeText:
            'Steady hands, slower pulse. You feel normal again.',
          delta: { time: -5, energy: 9, stability: 10 },
          progressDelta: 4,
          tags: { boundary: 1 },
        },
      ],
    },
    {
      turn: 6,
      title: 'Hallway Post-Mortem',
      description:
        'Exam One is done. People immediately start dissecting question four in the hallway.',
      actions: [
        {
          id: 'a6-walk-past',
          label: 'Dodge the hallway panic and grab food',
          description: 'Refuel for Exams Two and Three instead of replaying the past.',
          outcomeText:
            'Quiet lunch, clean slate. Half the corridor is still spiraling.',
          delta: { time: -5, energy: 14, stability: 8 },
          progressDelta: 4,
          tags: { boundary: 1 },
        },
        {
          id: 'a6-check-answers',
          label: 'Compare every single answer right now',
          description: 'Feed the itch to know immediately.',
          outcomeText:
            'You nailed two hard parts and whiffed one easy one. Mood tanks.',
          delta: { time: -6, energy: -5, stability: -8 },
          progressDelta: 2,
          tags: { avoidance: 1 },
        },
        {
          id: 'a6-quick-pivot',
          label: 'Note one pacing fix and move on',
          description: 'Spend five minutes adjusting your plan, then lock back in.',
          outcomeText:
            'Clean pivot. You hit Exam Two smarter than you started.',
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
        'Exam Two is denser than the first, and you still have a stack of half-done practice sets.',
      actions: [
        {
          id: 'a7-pattern-focus',
          label: 'Drill the 20% that gets 80% of marks',
          description: 'Drop perfectionism and chase high-leverage points.',
          outcomeText:
            'Pragmatic and fast. Confidence finally stops sliding.',
          delta: { time: -8, energy: -7, stability: 5 },
          progressDelta: 14,
          tags: { risk: 1 },
        },
        {
          id: 'a7-brute-force',
          label: 'Grind every remaining problem',
          description: 'Refuse to leave a single exercise unchecked.',
          outcomeText:
            'You cover a lot of ground, and your shoulders turn into concrete.',
          delta: { time: -12, energy: -14, stability: -7 },
          progressDelta: 13,
          tags: { grind: 1 },
        },
        {
          id: 'a7-avoid-scroll',
          label: 'Take a "quick break" on your phone',
          description: 'Escape the pressure for just ten minutes.',
          outcomeText:
            'Ten minutes somehow became forty. Classic trap.',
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
        'Two exams down, one final boss left. Your notes suddenly look way less terrifying.',
      actions: [
        {
          id: 'a8-teach-aloud',
          label: 'Explain the hardest topic out loud',
          description: 'You spot gaps instantly when you actually hear yourself talk.',
          outcomeText:
            'Two shaky concepts finally snap right into place.',
          delta: { time: -7, energy: -6, stability: 5 },
          progressDelta: 15,
          tags: { risk: 1 },
        },
        {
          id: 'a8-polish-margins',
          label: 'Reorganize every folder and PDF tab',
          description: 'Clean house to feel ahead of the chaos.',
          outcomeText:
            'Super tidy desktop. Zero extra mastery.',
          delta: { time: -6, energy: 2, stability: 1 },
          progressDelta: 3,
          tags: { avoidance: 1 },
        },
        {
          id: 'a8-early-bed',
          label: 'Stop at midnight and actually sleep',
          description: 'Trust the studying already sitting in your head.',
          outcomeText:
            'Hardest discipline of the week, probably the smartest move too.',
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
        'One last push and you are officially free from this 48-hour nightmare.',
      actions: [
        {
          id: 'a9-full-sim',
          label: 'Skim three core solution templates',
          description: 'Keep the structure sharp without burning fresh energy.',
          outcomeText:
            'Repeatable moves ready for whatever curveball shows up.',
          delta: { time: -6, energy: -5, stability: 6 },
          progressDelta: 12,
          tags: { boundary: 1 },
        },
        {
          id: 'a9-deep-gamble',
          label: 'Master the one nightmare proof everyone fears',
          description: 'High risk, massive payoff if it lands on the paper.',
          outcomeText:
            'Brutal climb. If that question shows up tomorrow, you own it.',
          delta: { time: -9, energy: -11, stability: -3 },
          progressDelta: 16,
          tags: { risk: 1, grind: 1 },
        },
        {
          id: 'a9-rest-prep',
          label: 'Pack your bag and decompress early',
          description: 'Show up with a quiet brain instead of panic eyes.',
          outcomeText:
            'You let go of chasing the final 5%. Instant relief.',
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
        'Final bell hits. You walk out into fresh air with the 48-hour storm behind you.',
      actions: [
        {
          id: 'a10-reflect',
          label: 'Close the books and go for a walk',
          description: 'Let the sprint end instead of mentally grading yourself.',
          outcomeText:
            'Score aside, you actually got through it standing upright.',
          delta: { time: -2, energy: 10, stability: 10 },
          progressDelta: 8,
          tags: { boundary: 1 },
        },
        {
          id: 'a10-finish-strong',
          label: 'Double-check every step to the buzzer',
          description: 'Catch silly mistakes before turning it in.',
          outcomeText:
            'You spot a minus sign error with thirty seconds left on the clock. Clutch.',
          delta: { time: -4, energy: -8, stability: 1 },
          progressDelta: 14,
          tags: { grind: 1, risk: 1 },
        },
        {
          id: 'a10-shut-out',
          label: 'Bounce early and mute the group chats',
          description: 'Protect the calm you just fought hard to keep.',
          outcomeText:
            'Silence hits differently right now.',
          delta: { time: -1, energy: 8, stability: 7 },
          progressDelta: 3,
          tags: { avoidance: 1, boundary: 1 },
        },
      ],
    },
  ],
};
