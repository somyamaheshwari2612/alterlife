import type { ScenarioTemplate } from '../types/game';

export const businessScenario: ScenarioTemplate = {
  id: 'business-empty-storefront',
  category: 'business',
  title: 'The Empty Storefront',
  introLine:
    'Your project is live, the analytics tab is open, and the visitor count is aggressively hovering near zero.',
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
        'You shipped at 3 AM and refreshed the analytics tab six times. Twelve pageviews total, and nine of them are yours.',
      actions: [
        {
          id: 't1-direct-dm',
          label: 'DM 10 potential users personally',
          description:
            'Send short, specific notes asking what actually annoys them.',
          outcomeText:
            'Lowkey awkward to send those DMs, but three people actually replied with legit questions.',
          delta: { time: -8, energy: -6, stability: 4 },
          progressDelta: 12,
          tags: { risk: 1, boundary: 1 },
          delayedEffect: {
            targetTurn: 3,
            label: 'Warm replies',
            message:
              'From Turn 1: One of the strangers you DMed tried your link and sent real feedback.',
            delta: { stability: 6 },
            progressDelta: 8,
          },
        },
        {
          id: 't1-polish-ui',
          label: 'Tweak the landing page for hours',
          description:
            'Adjust fonts, spacing, and button copy until it feels safer to post.',
          outcomeText:
            'The page looks way cleaner. Still, zero new humans have seen it.',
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
            'Your shoulders finally drop. The launch is still quiet, but your brain actually works tomorrow.',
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
        'Your launch post stalls at four likes. Meanwhile, a random clone of a similar idea is blowing up on your feed.',
      actions: [
        {
          id: 't2-ship-thread',
          label: 'Post a raw build-in-public story',
          description:
            'Share the actual problem and what broke while building it.',
          outcomeText:
            'A few builders bookmark it and comment on the honesty. Not viral, definitely alive.',
          delta: { time: -8, energy: -4, stability: 2 },
          progressDelta: 10,
          tags: { risk: 1 },
        },
        {
          id: 't2-doomscroll',
          label: 'Stalk the trending competitor all evening',
          description:
            'Compare every feature, headline, and comment on their thread.',
          outcomeText:
            'You spot two positioning gaps, and comparison immediately tanks your mood.',
          delta: { time: -10, energy: -8, stability: -8 },
          progressDelta: 6,
          tags: { avoidance: 1 },
        },
        {
          id: 't2-pick-niche',
          label: 'Write down one concrete audience',
          description:
            'Stop pitching everyone and name the exact person who needs this.',
          outcomeText:
            'Cutting half the imaginary audience makes the next move weirdly obvious.',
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
        'A stranger leaves a blunt reply: "Why would anyone use this over a spreadsheet?" Your ego takes a direct hit.',
      actions: [
        {
          id: 't3-ask-follow',
          label: 'Thank them and ask what they use now',
          description:
            'Treat the sting as data instead of a personal attack.',
          outcomeText:
            'They chill out immediately and explain the exact messy step spreadsheets break on.',
          delta: { time: -5, energy: -4, stability: 6 },
          progressDelta: 12,
          tags: { boundary: 1, risk: 1 },
        },
        {
          id: 't3-defend',
          label: 'Reply with a giant feature list',
          description:
            'Explain why they missed the point and prove it works.',
          outcomeText:
            'Feels good for ten seconds. Then the thread just gets awkward and dies.',
          delta: { time: -8, energy: -8, stability: -6 },
          progressDelta: 2,
          tags: { grind: 1 },
        },
        {
          id: 't3-rebuild-core',
          label: 'Cut the fluff and simplify',
          description:
            'Delete two confusing steps so the point lands in ten seconds.',
          outcomeText:
            'Less clutter, fewer excuses. You feel back in charge of the build.',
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
        'Someone offers to boost your project with spammy directory blasts for a quick chunk of your budget and time.',
      actions: [
        {
          id: 't4-decline',
          label: 'Skip it and stay manual',
          description:
            'Keep conversations real even if the graph climbs slower.',
          outcomeText:
            'No fake spike today, but every person who clicks actually cares.',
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
            'Mods leave it up and a real trickle of curious clicks rolls in.',
          delta: { time: -8, energy: -5, stability: 0 },
          progressDelta: 13,
          tags: { risk: 1 },
          delayedEffect: {
            targetTurn: 6,
            label: 'Community callback',
            message:
              'From Turn 4: Someone from that niche group dropped your link in a group chat.',
            delta: { stability: 5 },
            progressDelta: 10,
          },
        },
        {
          id: 't4-mass-submit',
          label: 'Submit everywhere in a late-night sprint',
          description:
            'Fill out 15 directories back to back to force the numbers up.',
          outcomeText:
            'Traffic twitches for five minutes, then flatlines. Your eyes burn.',
          delta: { time: -12, energy: -12, stability: -5 },
          progressDelta: 7,
          tags: { grind: 1, risk: 1 },
        },
      ],
    },
    {
      turn: 5,
      title: 'Midpoint Reality Check',
      description:
        'Halfway through the sprint. A friend asks straight up: "If nobody pays next month, are you still doing this?"',
      actions: [
        {
          id: 't5-commit-small',
          label: 'Pick a realistic 30-day target',
          description:
            'Swap vague hype for five actual active users.',
          outcomeText:
            'Way clearer. You know what counts as a win without frying yourself.',
          delta: { time: -5, energy: 4, stability: 9 },
          progressDelta: 8,
          tags: { boundary: 1 },
        },
        {
          id: 't5-double-down',
          label: 'Go all-in on a feature marathon',
          description:
            'Cancel weekend plans and build the v2 living in your head.',
          outcomeText:
            'You ship a ton of code, and somehow still have not talked to a user all day.',
          delta: { time: -12, energy: -14, stability: -6 },
          progressDelta: 11,
          tags: { grind: 1 },
          delayedEffect: {
            targetTurn: 7,
            label: 'Sprint hangover',
            message:
              'From Turn 5: That feature marathon finally caught up. Brain fog hits hard.',
            delta: { energy: -6, stability: -4 },
          },
        },
        {
          id: 't5-ask-demo',
          label: 'Get two people on a quick screen-share',
          description:
            'Watch where they actually get confused instead of guessing.',
          outcomeText:
            'Super awkward for five minutes, genuinely priceless for the next fifty.',
          delta: { time: -7, energy: -6, stability: 4 },
          progressDelta: 15,
          tags: { risk: 1 },
        },
      ],
    },
    {
      turn: 6,
      title: 'The Weird Request',
      description:
        'An early visitor emails asking for a specific workflow that only half matches what you built.',
      actions: [
        {
          id: 't6-tailor-pilot',
          label: 'Build a tiny pilot just for them',
          description:
            'Trade broad appeal for one genuinely obsessed user.',
          outcomeText:
            'They reply in an hour: "This actually saved me time today."',
          delta: { time: -10, energy: -8, stability: 5 },
          progressDelta: 16,
          tags: { risk: 1, grind: 1 },
        },
        {
          id: 't6-say-no',
          label: 'Keep the scope tight politely',
          description:
            'Explain what you focus on and offer a simple workaround.',
          outcomeText:
            'Your roadmap stays clean instead of turning into a franken-app.',
          delta: { time: -4, energy: 3, stability: 6 },
          progressDelta: 7,
          tags: { boundary: 1 },
        },
        {
          id: 't6-defer',
          label: 'Drop it in the backlog and pause',
          description:
            'Avoid promising anything until you feel more confident.',
          outcomeText:
            'Safe, quiet, and slightly stalled. The email thread goes cold.',
          delta: { time: -5, energy: 4, stability: -3 },
          progressDelta: 1,
          tags: { avoidance: 1 },
        },
      ],
    },
    {
      turn: 7,
      title: 'Energy Crash',
      description:
        'The launch high is completely gone. Every tiny bug looks huge, and your sleep schedule is hanging by a thread.',
      actions: [
        {
          id: 't7-rest-hard',
          label: 'Take a real half-day offline',
          description:
            'Mute notifications and let your brain actually reset.',
          outcomeText:
            'You come back remembering why you even cared about this idea.',
          delta: { time: -8, energy: 16, stability: 10 },
          progressDelta: 2,
          tags: { boundary: 1 },
        },
        {
          id: 't7-caffeine-push',
          label: 'Power through with late-night cold outreach',
          description:
            'Ignore the fatigue and crank out another batch of messages.',
          outcomeText:
            'Output hits the target, though your tone gets snappy and you feel wired.',
          delta: { time: -9, energy: -14, stability: -10 },
          progressDelta: 12,
          tags: { grind: 1 },
        },
        {
          id: 't7-routine',
          label: 'Pick one high-impact fix and stop',
          description:
            'Fix the single onboarding snag and call it a day.',
          outcomeText:
            'Small, finishable, and way more energizing than grinding forever.',
          delta: { time: -6, energy: 2, stability: 6 },
          progressDelta: 9,
          tags: { boundary: 1 },
        },
      ],
    },
    {
      turn: 8,
      title: 'First Real Pull',
      description:
        'A user asks how to invite a teammate. That is the first organic sign of life since launch day.',
      actions: [
        {
          id: 't8-concierge',
          label: 'Set them up personally in 15 minutes',
          description:
            'Onboard them by hand and ask what surprised them.',
          outcomeText:
            'They invite two teammates before dinner. Your chart finally points up.',
          delta: { time: -9, energy: -7, stability: 7 },
          progressDelta: 18,
          tags: { risk: 1 },
        },
        {
          id: 't8-document',
          label: 'Write a quick-start guide',
          description:
            'Make it repeatable for whoever shows up next.',
          outcomeText:
            'Less hype today, fewer headaches next week.',
          delta: { time: -8, energy: -4, stability: 5 },
          progressDelta: 11,
          tags: { boundary: 1 },
        },
        {
          id: 't8-auto-rush',
          label: 'Rush a full team-billing system',
          description:
            'Try to catch the wave by building way too big right now.',
          outcomeText:
            'Three days of scope crammed into one night. You are stretched thin.',
          delta: { time: -12, energy: -12, stability: -8 },
          progressDelta: 8,
          tags: { grind: 1, avoidance: 1 },
        },
      ],
    },
    {
      turn: 9,
      title: 'Last Window',
      description:
        'You have one clean shot to share what you learned before this sprint wraps up.',
      actions: [
        {
          id: 't9-case-study',
          label: 'Post a concrete before/after story',
          description:
            'Show the real user win instead of another vague slogan.',
          outcomeText:
            'People immediately get what it does without needing to squint.',
          delta: { time: -7, energy: -5, stability: 5 },
          progressDelta: 14,
          tags: { risk: 1 },
        },
        {
          id: 't9-rework-logo',
          label: 'Rebrand the colors and logo again',
          description:
            'Make the deck spotless before anyone judges it.',
          outcomeText:
            'Looks crisp. Brings in zero new conversations.',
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
            'Two quiet leads resurface and promise to test it this week.',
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
        'The sprint clock hits zero. One last move decides how you close out this chapter.',
      actions: [
        {
          id: 't10-ship-note',
          label: 'Post an honest update and keep one habit',
          description:
            'Log what worked, skip the drama, and plan tomorrow lightly.',
          outcomeText:
            'No fireworks needed. The project is actually moving, and you know how to run it.',
          delta: { time: -4, energy: 4, stability: 10 },
          progressDelta: 10,
          tags: { boundary: 1 },
        },
        {
          id: 't10-final-push',
          label: 'Send one last bold pitch',
          description:
            'Message the dream partner you have been dodging all week.',
          outcomeText:
            'Zero regrets. Whatever they reply, you actually took the shot.',
          delta: { time: -6, energy: -10, stability: -4 },
          progressDelta: 15,
          tags: { risk: 1, grind: 1 },
        },
        {
          id: 't10-step-back',
          label: 'Archive the dashboard and log off',
          description:
            'Stop staring at the counter and let the dust settle.',
          outcomeText:
            'Quiet again, minus the panic. Lessons intact.',
          delta: { time: -2, energy: 10, stability: 8 },
          progressDelta: 2,
          tags: { boundary: 1, avoidance: 1 },
        },
      ],
    },
  ],
};
