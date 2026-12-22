import type { ScenarioTemplate } from '../types/game';

export const businessScenario: ScenarioTemplate = {
  id: 'business-empty-storefront',
  category: 'business',
  title: 'The Empty Storefront',
  introLine:
    'Your project is live, the neon sign is humming, and the traffic counter has barely moved past zero.',
  objectiveLabel: 'Traction & First Users',
  intendedProgress: 100,
  startingResources: {
    time: 75,
    energy: 75,
    stability: 70,
  },
  events: [
    {
      turn: 1,
      title: 'A Quiet Launch',
      description:
        'You shipped overnight and refreshed the analytics tab six times. Twelve pageviews — nine of them are yours.',
      actions: [
        {
          id: 't1-direct-dm',
          label: 'DM 10 potential users personally',
          description:
            'Send short, specific notes asking what actually frustrates them.',
          outcomeText:
            'Slow and slightly nerve-wracking, but three people actually reply with real questions.',
          delta: { time: -8, energy: -6, stability: 4 },
          progressDelta: 12,
          tags: { risk: 1, boundary: 1 },
          delayedEffect: {
            targetTurn: 3,
            label: 'Warm replies',
            message:
              'From Turn 1: One of the strangers you DMed tried your link and shared feedback.',
            delta: { stability: 6 },
            progressDelta: 8,
          },
        },
        {
          id: 't1-polish-ui',
          label: 'Spend hours tweaking the landing page',
          description:
            'Adjust fonts, gradients, and button copy until it feels safer to share.',
          outcomeText:
            'The page looks sharper, though nobody new has seen it yet.',
          delta: { time: -10, energy: -5, stability: -2 },
          progressDelta: 4,
          tags: { avoidance: 1, grind: 1 },
        },
        {
          id: 't1-walk-away',
          label: 'Close the laptop and rest',
          description:
            'Recover from the launch sprint before making any loud moves.',
          outcomeText:
            'Your shoulders drop. The silence is still there, but you feel sharper for tomorrow.',
          delta: { time: -6, energy: 12, stability: 8 },
          progressDelta: 0,
          tags: { boundary: 1 },
        },
      ],
    },
    {
      turn: 2,
      title: 'The Algorithm Shrug',
      description:
        'Your launch post stalls at four likes. Meanwhile, a flashy clone of a similar idea is trending in your feed.',
      actions: [
        {
          id: 't2-ship-thread',
          label: 'Post a raw build-in-public story',
          description:
            'Share the honest problem and what broke while building it.',
          outcomeText:
            'A few builders bookmark it and comment on your honesty. Not viral, but alive.',
          delta: { time: -8, energy: -4, stability: 2 },
          progressDelta: 10,
          tags: { risk: 1 },
        },
        {
          id: 't2-doomscroll',
          label: 'Study the trending competitor all evening',
          description:
            'Compare every feature, headline, and comment on their thread.',
          outcomeText:
            'You spot two positioning gaps, but comparison drains your momentum.',
          delta: { time: -10, energy: -8, stability: -8 },
          progressDelta: 6,
          tags: { avoidance: 1 },
        },
        {
          id: 't2-pick-niche',
          label: 'Write down one concrete audience',
          description:
            'Stop pitching "everyone" and define the exact person who needs this.',
          outcomeText:
            'Cutting half the imagined audience makes the next step suddenly obvious.',
          delta: { time: -6, energy: -3, stability: 6 },
          progressDelta: 9,
          tags: { boundary: 1 },
        },
      ],
    },
    {
      turn: 3,
      title: 'The Harsh Comment',
      description:
        'A stranger leaves a blunt comment: "Why would anyone use this over a spreadsheet?" Your pulse spikes.',
      actions: [
        {
          id: 't3-ask-follow',
          label: 'Thank them and ask what they use now',
          description:
            'Treat the sting as data instead of a verdict on your ability.',
          outcomeText:
            'They soften immediately and describe the exact awkward step spreadsheets break on.',
          delta: { time: -5, energy: -4, stability: 6 },
          progressDelta: 12,
          tags: { boundary: 1, risk: 1 },
        },
        {
          id: 't3-defend',
          label: 'Reply with a long list of features',
          description:
            'Explain why they misunderstood the vision and prove it works.',
          outcomeText:
            'You feel briefly justified, then realize the thread just got tense and quieter.',
          delta: { time: -8, energy: -8, stability: -6 },
          progressDelta: 2,
          tags: { grind: 1 },
        },
        {
          id: 't3-rebuild-core',
          label: 'Quietly cut the fluff and simplify',
          description:
            'Remove two confusing steps so the value lands in ten seconds.',
          outcomeText:
            'Less surface area, fewer excuses. You feel back in control of the craft.',
          delta: { time: -10, energy: -9, stability: 2 },
          progressDelta: 11,
          tags: { grind: 1 },
        },
      ],
    },
    {
      turn: 4,
      title: 'A Distracting Shortcut',
      description:
        'Someone offers to "boost" your project with paid directory blasts for a quick chunk of your budget and time.',
      actions: [
        {
          id: 't4-decline',
          label: 'Pass and stay manual',
          description:
            'Keep conversations human even if the graph climbs slower.',
          outcomeText:
            'No fake spike today, but every visitor you earn from here actually cares.',
          delta: { time: -4, energy: -2, stability: 5 },
          progressDelta: 6,
          tags: { boundary: 1 },
        },
        {
          id: 't4-experiment',
          label: 'Test one small niche community',
          description:
            'Skip the blast and write a tailored post for one relevant group.',
          outcomeText:
            'Moderators keep it up and a trickle of curious clicks starts arriving.',
          delta: { time: -8, energy: -5, stability: 0 },
          progressDelta: 13,
          tags: { risk: 1 },
          delayedEffect: {
            targetTurn: 6,
            label: 'Community callback',
            message:
              'From Turn 4: Someone from that niche community linked your tool in a group chat.',
            delta: { stability: 5 },
            progressDelta: 10,
          },
        },
        {
          id: 't4-mass-submit',
          label: 'Submit everywhere in a late-night sprint',
          description:
            'Fill out 15 directories back-to-back to force the numbers up.',
          outcomeText:
            'The traffic bar twitches, then drops flat. Your eyes burn.',
          delta: { time: -12, energy: -12, stability: -5 },
          progressDelta: 7,
          tags: { grind: 1, risk: 1 },
        },
      ],
    },
    {
      turn: 5,
      title: 'Midpoint Check-In',
      description:
        'Halfway through the sprint. A friend asks honestly: "If nobody pays next month, will you still keep going?"',
      actions: [
        {
          id: 't5-commit-small',
          label: 'Define a realistic 30-day milestone',
          description:
            'Replace vague ambition with five real active users as the target.',
          outcomeText:
            'The fog clears. You know what counts as progress without burning down the house.',
          delta: { time: -5, energy: 4, stability: 9 },
          progressDelta: 8,
          tags: { boundary: 1 },
        },
        {
          id: 't5-double-down',
          label: 'Go all-in on a feature marathon',
          description:
            'Cancel weekend plans and build the v2 you have been imagining.',
          outcomeText:
            'You crank out impressive code, though you haven’t spoken to a user all day.',
          delta: { time: -12, energy: -14, stability: -6 },
          progressDelta: 11,
          tags: { grind: 1 },
          delayedEffect: {
            targetTurn: 7,
            label: 'Sprint hangover',
            message:
              'From Turn 5: The feature marathon caught up with you — lingering fatigue hits.',
            delta: { energy: -6, stability: -4 },
          },
        },
        {
          id: 't5-ask-demo',
          label: 'Invite two people to live screen-share',
          description:
            'Watch where they actually hesitate instead of guessing.',
          outcomeText:
            'Awkward for five minutes, priceless for the next fifty.',
          delta: { time: -7, energy: -6, stability: 4 },
          progressDelta: 15,
          tags: { risk: 1 },
        },
      ],
    },
    {
      turn: 6,
      title: 'The Unexpected Request',
      description:
        'An early visitor emails asking for a specific workflow that only partially matches what you built.',
      actions: [
        {
          id: 't6-tailor-pilot',
          label: 'Build a tiny pilot just for them',
          description:
            'Trade breadth for one deeply satisfied real user.',
          outcomeText:
            'They reply within an hour: "This actually saved me time today."',
          delta: { time: -10, energy: -8, stability: 5 },
          progressDelta: 16,
          tags: { risk: 1, grind: 1 },
        },
        {
          id: 't6-say-no',
          label: 'Politely keep the scope tight',
          description:
            'Tell them what you focus on and offer a simple workaround.',
          outcomeText:
            'You protect your roadmap and avoid turning the product into a patchwork.',
          delta: { time: -4, energy: 3, stability: 6 },
          progressDelta: 7,
          tags: { boundary: 1 },
        },
        {
          id: 't6-defer',
          label: 'Add it to the backlog and pause',
          description:
            'Avoid promising anything until you feel more confident.',
          outcomeText:
            'Safe, quiet, and slightly stalled. The thread goes cold.',
          delta: { time: -5, energy: 4, stability: -3 },
          progressDelta: 1,
          tags: { avoidance: 1 },
        },
      ],
    },
    {
      turn: 7,
      title: 'Energy Dip',
      description:
        'The novelty has worn off. Every bug looks bigger than it is, and your sleep schedule is starting to fray.',
      actions: [
        {
          id: 't7-rest-hard',
          label: 'Take a real half-day offline',
          description:
            'Step away from notifications and let your brain reset.',
          outcomeText:
            'You come back remembering why you cared about this problem in the first place.',
          delta: { time: -8, energy: 16, stability: 10 },
          progressDelta: 2,
          tags: { boundary: 1 },
        },
        {
          id: 't7-caffeine-push',
          label: 'Power through with late-night outreach',
          description:
            'Ignore the fatigue and send another batch of cold messages.',
          outcomeText:
            'You hit your output target, but your tone gets rushed and your nerves fray.',
          delta: { time: -9, energy: -14, stability: -10 },
          progressDelta: 12,
          tags: { grind: 1 },
        },
        {
          id: 't7-routine',
          label: 'Cut the day to one high-leverage task',
          description:
            'Fix the single onboarding snag and stop when it ships.',
          outcomeText:
            'Contained, finishable, and surprisingly energizing.',
          delta: { time: -6, energy: 2, stability: 6 },
          progressDelta: 9,
          tags: { boundary: 1 },
        },
      ],
    },
    {
      turn: 8,
      title: 'A Live Signal',
      description:
        'One user asks how to invite a teammate — the first real sign of organic pull since launch day.',
      actions: [
        {
          id: 't8-concierge',
          label: 'Onboard them personally in 15 minutes',
          description:
            'Set up their workspace by hand and ask what surprised them.',
          outcomeText:
            'They invite two teammates before dinner. Your chart finally tilts upward.',
          delta: { time: -9, energy: -7, stability: 7 },
          progressDelta: 18,
          tags: { risk: 1 },
        },
        {
          id: 't8-document',
          label: 'Write a clean quick-start guide',
          description:
            'Make it repeatable for whoever arrives next.',
          outcomeText:
            'Slower glow, stronger foundation. Fewer future support headaches.',
          delta: { time: -8, energy: -4, stability: 5 },
          progressDelta: 11,
          tags: { boundary: 1 },
        },
        {
          id: 't8-auto-rush',
          label: 'Rush a full team-billing system',
          description:
            'Try to capture the moment by building big before asking.',
          outcomeText:
            'Three days of complexity crammed into one night. You feel stretched thin.',
          delta: { time: -12, energy: -12, stability: -8 },
          progressDelta: 8,
          tags: { grind: 1, avoidance: 1 },
        },
      ],
    },
    {
      turn: 9,
      title: 'Last Chance Before Showcase',
      description:
        'You have one clear window to share what you learned before this sprint wraps up.',
      actions: [
        {
          id: 't9-case-study',
          label: 'Share a concrete before/after story',
          description:
            'Turn the real user win into a short, grounded post.',
          outcomeText:
            'People actually see what it does instead of guessing from a slogan.',
          delta: { time: -7, energy: -5, stability: 5 },
          progressDelta: 14,
          tags: { risk: 1 },
        },
        {
          id: 't9-rework-logo',
          label: 'Rebrand the colors and logo once more',
          description:
            'Make the presentation spotless before anyone judges it.',
          outcomeText:
            'It looks crisp, though it doesn’t bring a single new conversation.',
          delta: { time: -9, energy: -6, stability: -3 },
          progressDelta: 3,
          tags: { avoidance: 1 },
        },
        {
          id: 't9-follow-up',
          label: 'Check in with every warm lead',
          description:
            'Close the loop with everyone who replied earlier this sprint.',
          outcomeText:
            'Two silent leads resurface and promise to try it this week.',
          delta: { time: -8, energy: -6, stability: 3 },
          progressDelta: 12,
          tags: { grind: 1, risk: 1 },
        },
      ],
    },
    {
      turn: 10,
      title: 'Closing the Tab',
      description:
        'The sprint clock hits zero. One final decision sets the tone for how you leave this chapter.',
      actions: [
        {
          id: 't10-ship-note',
          label: 'Send an honest update & keep one habit',
          description:
            'Celebrate what moved, log what failed, and schedule tomorrow lightly.',
          outcomeText:
            'No fireworks required — the storefront is open, and you know how to run it.',
          delta: { time: -4, energy: 4, stability: 10 },
          progressDelta: 10,
          tags: { boundary: 1 },
        },
        {
          id: 't10-final-push',
          label: 'Make one last high-stakes pitch',
          description:
            'Message the dream partner you have been putting off all week.',
          outcomeText:
            'You leave nothing on the table. Whatever they reply, you took the shot.',
          delta: { time: -6, energy: -10, stability: -4 },
          progressDelta: 15,
          tags: { risk: 1, grind: 1 },
        },
        {
          id: 't10-step-back',
          label: 'Archive the dashboard and decompress',
          description:
            'Stop watching the counter and let the numbers settle.',
          outcomeText:
            'Quiet settles back in — lighter this time, with lessons intact.',
          delta: { time: -2, energy: 10, stability: 8 },
          progressDelta: 2,
          tags: { boundary: 1, avoidance: 1 },
        },
      ],
    },
  ],
};
