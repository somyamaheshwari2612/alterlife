import type { ScenarioCategory, ScenarioTemplate } from '../types/game';

interface CompactBeat {
  title: string;
  desc: string;
  a: [string, string, string, number, number, number, number]; // label, desc, outcome, t, e, s, obj
  b: [string, string, string, number, number, number, number];
  c: [string, string, string, number, number, number, number];
}

function buildCompactScenario(params: {
  id: string;
  category: ScenarioCategory;
  title: string;
  introLine: string;
  objectiveLabel: string;
  startingResources: { time: number; energy: number; stability: number };
  echoTurn1: { label: string; message: string; stability: number; progress: number };
  echoTurn5: { label: string; message: string; energy: number; stability: number };
  beats: CompactBeat[];
}): ScenarioTemplate {
  return {
    id: params.id,
    category: params.category,
    title: params.title,
    introLine: params.introLine,
    objectiveLabel: params.objectiveLabel,
    intendedProgress: 100,
    startingResources: params.startingResources,
    events: params.beats.map((beat, idx) => {
      const turn = idx + 1;
      return {
        turn,
        title: beat.title,
        description: beat.desc,
        actions: [
          {
            id: `${params.category}-t${turn}-a`,
            label: beat.a[0],
            description: beat.a[1],
            outcomeText: beat.a[2],
            delta: { time: beat.a[3], energy: beat.a[4], stability: beat.a[5] },
            progressDelta: beat.a[6],
            tags: { risk: 1 },
            ...(turn === 1
              ? {
                  delayedEffect: {
                    targetTurn: 3,
                    label: params.echoTurn1.label,
                    message: params.echoTurn1.message,
                    delta: { stability: params.echoTurn1.stability },
                    progressDelta: params.echoTurn1.progress,
                  },
                }
              : {}),
          },
          {
            id: `${params.category}-t${turn}-b`,
            label: beat.b[0],
            description: beat.b[1],
            outcomeText: beat.b[2],
            delta: { time: beat.b[3], energy: beat.b[4], stability: beat.b[5] },
            progressDelta: beat.b[6],
            tags: turn % 2 === 0 ? { avoidance: 1 } : { grind: 1 },
            ...(turn === 5
              ? {
                  delayedEffect: {
                    targetTurn: 7,
                    label: params.echoTurn5.label,
                    message: params.echoTurn5.message,
                    delta: {
                      energy: params.echoTurn5.energy,
                      stability: params.echoTurn5.stability,
                    },
                  },
                }
              : {}),
          },
          {
            id: `${params.category}-t${turn}-c`,
            label: beat.c[0],
            description: beat.c[1],
            outcomeText: beat.c[2],
            delta: { time: beat.c[3], energy: beat.c[4], stability: beat.c[5] },
            progressDelta: beat.c[6],
            tags: { boundary: 1 },
          },
        ],
      };
    }),
  };
}

export const financialScenario = buildCompactScenario({
  id: 'financial-thin-margin',
  category: 'financial',
  title: 'The Thin Margin',
  introLine:
    'The numbers on the page do not lie, yet panic never balanced a ledger.',
  objectiveLabel: 'Financial Breathing Room',
  startingResources: { time: 72, energy: 70, stability: 65 },
  echoTurn1: {
    label: 'Hidden leak found',
    message: 'From Turn 1: Canceling those forgotten subscriptions quietly freed up cash.',
    stability: 7,
    progress: 8,
  },
  echoTurn5: {
    label: 'Exhaustion bill',
    message: 'From Turn 5: Working double shifts left your reserves frayed.',
    energy: -6,
    stability: -4,
  },
  beats: [
    {
      title: 'Opening the Statement',
      desc: 'You finally look at the balance instead of guessing.',
      a: ['Audit every recurring bill', 'Spot what actually drains you.', 'Painful for twenty minutes, clarifying for months.', -7, -5, 4, 13],
      b: ['Close the app for tonight', 'Protect your evening mood.', 'Temporary quiet, same number waiting.', -4, 5, -4, 2],
      c: ['List your 3 essential expenses', 'Separate survival from noise.', 'Grounds the panic immediately.', -5, -2, 7, 9],
    },
    {
      title: 'An Unexpected Expense',
      desc: 'Something breaks at the worst possible week of the month.',
      a: ['Call to negotiate a split payment', 'Ask before assuming the answer is no.', 'They agree to two smaller dates.', -6, -5, 5, 12],
      b: ['Put it off until next week', 'Keep the cash visible longer.', 'Buys calm today, adds pressure later.', -5, 3, -5, 2],
      c: ['Trim one flexible category', 'Absorb the hit calmly.', 'Tight, honest, and sustainable.', -5, -3, 6, 10],
    },
    {
      title: 'The Extra Shift Offer',
      desc: 'Extra money is on the table, at the cost of your sleep and evening.',
      a: ['Take half the shift window', 'Balance income and recovery.', 'Helpful buffer without collapsing.', -8, -7, 2, 13],
      b: ['Accept the entire marathon', 'Chase maximum short-term payout.', 'The envelope grows, your hands tremble.', -11, -13, -6, 14],
      c: ['Decline and protect energy', 'Stay sharp for higher-leverage moves.', 'Less cash today, steadier week.', -3, 10, 7, 3],
    },
    {
      title: 'Comparison Noise',
      desc: 'Friends invite you to an expensive dinner everyone else seems fine paying for.',
      a: ['Suggest a cheaper hangout instead', 'Risk the awkward moment.', 'Two friends quietly thank you for saying it.', -4, 2, 7, 10],
      b: ['Go anyway and figure it out later', 'Avoid feeling left out.', 'Good laughs, lingering sting afterwards.', -6, 3, -7, 1],
      c: ['Send a polite rain check', 'Stay aligned with your plan.', 'Quiet confidence replaces guilt.', -3, 4, 6, 7],
    },
    {
      title: 'Mid-Month Squeeze',
      desc: 'Halfway through the cycle. Every small choice echoes louder now.',
      a: ['Pitch a quick freelance skill', 'Trade focus for a real buffer.', 'One reply says they need help this week.', -9, -8, 3, 15],
      b: ['Take on every random odd job', 'Grind relentlessly for relief.', 'Progress rises, fatigue stacks up.', -12, -14, -8, 12],
      c: ['Set a daily spending floor', 'Simple rule beats constant guilt.', 'Decision fatigue drops dramatically.', -5, 4, 8, 9],
    },
    {
      title: 'The Impulse Test',
      desc: 'A glowing flash sale promises comfort after a brutal week.',
      a: ['Apply a 48-hour cooling rule', 'Wait until the craving fades.', 'By morning you barely remember it.', -3, 2, 6, 10],
      b: ['Scroll reviews for an hour', 'Stare at the cart instead of deciding.', 'Drains focus without adding value.', -7, -4, -3, 2],
      c: ['Treat yourself to a tiny free reset', 'Reward effort without debt.', 'You feel human again, balance intact.', -4, 9, 8, 5],
    },
    {
      title: 'A Helpful Lead',
      desc: 'An acquaintance mentions a small paid opportunity outside your usual circle.',
      a: ['Send a sharp, honest message', 'Put your hand up quickly.', 'They book a short call for tomorrow.', -7, -5, 4, 15],
      b: ['Wait until your portfolio is perfect', 'Hold back out of doubt.', 'The slot closes quietly overnight.', -6, 1, -5, 2],
      c: ['Ask a trusted mentor first', 'Double-check it fits your bandwidth.', 'Clears away hidden risks.', -5, -2, 6, 9],
    },
    {
      title: 'Paperwork Pile',
      desc: 'Receipts, deadlines, and small refunds sit stacked in a forgotten tab.',
      a: ['Process the highest-value item first', 'Capture the real win fast.', 'A quick refund lands on the ledger.', -6, -5, 6, 13],
      b: ['Clear everything in one brutal night', 'Finish it all at once.', 'Clean inbox, exhausted morning.', -10, -11, -4, 10],
      c: ['Schedule 20 minutes tomorrow', 'Bound the chore cleanly.', 'Manageable and contained.', -4, 6, 5, 6],
    },
    {
      title: 'Building the Buffer',
      desc: 'The edge is softening. One smart habit turns survival into margin.',
      a: ['Automate a tiny weekly transfer', 'Make discipline effortless.', 'Even small consistency changes posture.', -4, -2, 8, 12],
      b: ['Chase a risky quick return', 'Try to erase the gap overnight.', 'Heart racing, margin wobbles.', -6, -8, -9, 8],
      c: ['Review what actually worked', 'Keep the winners, drop the shame.', 'Clearer map for next month.', -5, 3, 8, 9],
    },
    {
      title: 'Closing the Ledger',
      desc: 'The month ends. You close the spreadsheet with steadier hands than you opened it.',
      a: ['Write next month’s calm baseline', 'Lock in momentum early.', 'The fog stays gone.', -4, 4, 10, 11],
      b: ['Push for one final earning sprint', 'Squeeze every hour left.', 'Stronger buffer, lighter tank.', -6, -10, -3, 13],
      c: ['Step back and breathe easy', 'Let the numbers settle.', 'Peace of mind returns.', -2, 10, 9, 4],
    },
  ],
});

export const relationshipScenario = buildCompactScenario({
  id: 'relationship-unsaid-thing',
  category: 'relationship',
  title: 'The Unsaid Thing',
  introLine:
    'A silence has lingered between you longer than either of you meant to allow.',
  objectiveLabel: 'Clarity & Trust',
  startingResources: { time: 74, energy: 70, stability: 66 },
  echoTurn1: {
    label: 'Honest tone',
    message: 'From Turn 1: Opening calmly instead of accusing lowered the wall between you.',
    stability: 8,
    progress: 8,
  },
  echoTurn5: {
    label: 'Bottled tension',
    message: 'From Turn 5: Holding everything in surfaced as sudden exhaustion.',
    energy: -6,
    stability: -5,
  },
  beats: [
    {
      title: 'The Cold Reply',
      desc: 'A short message lands flat. You cannot tell if it is distance or just a bad day.',
      a: ['Ask gently what is really going on', 'Invite honesty without attacking.', 'The tension drops a degree immediately.', -5, -4, 6, 13],
      b: ['Replay the text for an hour', 'Analyze every missing emoji.', 'Imagination writes ten worse endings.', -7, -6, -7, 1],
      c: ['Give it air until tomorrow', 'Choose timing over panic.', 'You protect your composure.', -4, 6, 7, 5],
    },
    {
      title: 'Old Friction Resurfaces',
      desc: 'A tiny scheduling mix-up pulls an older unresolved disagreement back to the surface.',
      a: ['Name the pattern kindly', 'Address the root, not just the symptom.', 'Awkward for a breath, genuinely lighter after.', -7, -6, 5, 14],
      b: ['List every past receipt', 'Prove you are not the only one at fault.', 'The room gets colder fast.', -8, -8, -8, 2],
      c: ['Reset the tone before continuing', 'Pause until both voices drop.', 'Keeps the bridge standing.', -4, 3, 8, 8],
    },
    {
      title: 'Friends Take Sides',
      desc: 'Someone nearby asks for your side of the story, inviting drama.',
      a: ['Share your feeling without trashing them', 'Stay grounded and fair.', 'Respect stays intact on all sides.', -5, -3, 6, 10],
      b: ['Vent everything late into the night', 'Feels thrilling for ten minutes.', 'Wakes up heavier than before.', -8, -8, -6, 2],
      c: ['Change the subject politely', 'Keep private conflicts private.', 'Boundaries feel surprisingly relieving.', -3, 5, 7, 8],
    },
    {
      title: 'Drafting the Message',
      desc: 'You open a blank chat box. Three different versions sit half-typed.',
      a: ['Send the honest, shorter draft', 'Own your part without over-explaining.', 'Typing dots appear almost instantly.', -5, -5, 6, 15],
      b: ['Rewrite it six times and delete', 'Wait for the flawless sentence.', 'Silence stretches another full day.', -8, -5, -4, 2],
      c: ['Ask to talk in person instead', 'Tone survives better out loud.', 'Both of you agree to meet.', -6, -3, 7, 12],
    },
    {
      title: 'The Hard Conversation',
      desc: 'Halfway through. The truth sits on the table, quiet and unguarded.',
      a: ['Listen without preparing a defense', 'Hear what hurt them first.', 'The wall cracks open cleanly.', -8, -7, 7, 16],
      b: ['Bottle your real needs to keep peace', 'Swallow the lump and smile.', 'Looks calm today, aches tomorrow.', -6, -9, -7, 4],
      c: ['State one clear boundary calmly', 'Kind and firm in the same breath.', 'You feel self-respect return.', -5, -3, 9, 12],
    },
    {
      title: 'The Awkward Pause',
      desc: 'Neither of you knows how to act normal again right after a serious talk.',
      a: ['Suggest one small shared moment', 'Rebuild warmth through action.', 'Laughter returns cautiously.', -6, -3, 7, 12],
      b: ['Over-apologize for everything', 'Erase yourself to rush comfort.', 'Leaves you oddly drained.', -5, -7, -5, 4],
      c: ['Let the new normal settle slowly', 'No need to force instant magic.', 'Steady footing holds.', -4, 6, 8, 8],
    },
    {
      title: 'Testing the Agreement',
      desc: 'A small moment arrives that tests whether the boundary actually holds.',
      a: ['Follow through gently and directly', 'Actions speak louder than promises.', 'Trust clicks up another notch.', -6, -4, 8, 14],
      b: ['Let it slide to avoid friction', 'Keep quiet one more time.', 'Old frustration flickers back.', -5, -3, -6, 2],
      c: ['Check in on how it felt', 'Treat repair as ongoing.', 'Feels collaborative instead of fragile.', -4, -1, 7, 10],
    },
    {
      title: 'Energy Check',
      desc: 'Emotional repair takes real stamina. You feel the weight of caring deeply.',
      a: ['Share your bandwidth honestly', 'Let them know you need a quiet night.', 'They appreciate the clarity.', -4, 8, 8, 9],
      b: ['Keep showing up on empty', 'Hide fatigue behind politeness.', 'Brittle smile, frayed nerves.', -7, -11, -7, 5],
      c: ['Spend an evening on your own anchor', 'Refill your own cup first.', 'You return genuinely warmer.', -5, 13, 9, 6],
    },
    {
      title: 'Clearer Ground',
      desc: 'The air is no longer heavy. Now you choose what shape this connection takes next.',
      a: ['Name what you appreciate aloud', 'Reinforce what works, not just flaws.', 'Both of you exhale.', -4, 2, 9, 12],
      b: ['Re-open old minor complaints', 'Double-check every corner.', 'Stirs dust better left settled.', -6, -6, -5, 2],
      c: ['Keep expectations realistic and kind', 'Leave room for growth.', 'Grounded optimism holds.', -4, 5, 8, 9],
    },
    {
      title: 'Leaving the Room Lighter',
      desc: 'Whatever the chapter ahead holds, the silence no longer owns it.',
      a: ['Close with honesty and warmth', 'No masks left at the door.', 'True clarity feels earned.', -3, 6, 10, 10],
      b: ['Keep pushing for total certainty', 'Demand promises nobody can guarantee.', 'Slight wobble at the finish.', -5, -7, -3, 8],
      c: ['Accept where you both stand', 'Let peace be the ending.', 'Steady and unburdened.', -2, 10, 9, 5],
    },
  ],
});

export const overwhelmScenario = buildCompactScenario({
  id: 'overwhelm-competing-fires',
  category: 'overwhelm',
  title: 'Too Many Fires',
  introLine:
    'Every tab demands priority at once. The real move is choosing what waits.',
  objectiveLabel: 'Control & Follow-Through',
  startingResources: { time: 70, energy: 68, stability: 64 },
  echoTurn1: {
    label: 'Breathing room',
    message: 'From Turn 1: Dropping the low-stakes obligation kept the whole week intact.',
    stability: 7,
    progress: 8,
  },
  echoTurn5: {
    label: 'Multitasking tax',
    message: 'From Turn 5: Trying to carry every fire at once drained your focus hard.',
    energy: -7,
    stability: -5,
  },
  beats: [
    {
      title: 'Everything Is "Urgent"',
      desc: 'Three commitments collide in the same afternoon window.',
      a: ['Rank by real consequence, not noise', 'Cut one fake emergency immediately.', 'The wall shrinks to a staircase.', -6, -3, 8, 13],
      b: ['Try answering all three at once', 'Bounce between tabs every 90 seconds.', 'Busy motion, barely any closure.', -10, -10, -7, 4],
      c: ['Ask for one honest extension', 'Trade pride for oxygen.', 'Someone replies: "No problem, take until Friday."', -4, 4, 8, 10],
    },
    {
      title: 'Curfew vs. Sprint',
      desc: 'The clock pushes hard against a commitment you cannot casually break.',
      a: ['Ship a lean working slice early', 'Finish the core before the bell.', 'Smaller than ideal, actually done.', -8, -7, 5, 14],
      b: ['Push past the cutoff anyway', 'Gamble on sneaking extra hours.', 'Adrenaline spikes, stability dips.', -9, -12, -8, 11],
      c: ['Hand off one piece to a teammate', 'Share the weight before breaking.', 'The sprint survives intact.', -5, 4, 7, 11],
    },
    {
      title: 'Notification Avalanche',
      desc: 'Every buzz yanks your attention out of the one task that matters.',
      a: ['Silence everything for 45 minutes', 'Guard one uninterrupted block.', 'You finish more in 45 than in three hours.', -6, -4, 7, 14],
      b: ['Keep checking "just in case"', 'Stay reactive all evening.', 'Fragmented focus, rising irritability.', -9, -8, -6, 3],
      c: ['Send one clear status update', 'Buy quiet by setting expectations.', 'The buzzing stops instantly.', -4, 2, 8, 9],
    },
    {
      title: 'The Helpful Favor',
      desc: 'Someone asks for "just 20 minutes" of your time right in the middle of your crunch.',
      a: ['Offer a shorter slot tomorrow', 'Be kind without sinking your ship.', 'They appreciate the honesty.', -3, 2, 8, 9],
      b: ['Say yes immediately out of guilt', 'Put your own deadline last.', 'Twenty turns into ninety.', -10, -9, -6, 2],
      c: ['Say no cleanly and kindly', 'Hold the line on your bandwidth.', 'Relieved exhale.', -2, 5, 9, 8],
    },
    {
      title: 'Midpoint Blur',
      desc: 'Everything feels half-finished. Motivation flickers.',
      a: ['Finish one tiny visible win', 'Close a single open loop.', 'Momentum reignites instantly.', -6, -4, 7, 13],
      b: ['Keep juggling all five fronts', 'Refuse to drop a single ball.', 'Energy leaks out of every corner.', -11, -13, -8, 11],
      c: ['Step outside for ten real minutes', 'Interrupt the tunnel vision.', 'Clearer head on return.', -5, 11, 9, 4],
    },
    {
      title: 'Scope Creep',
      desc: 'A simple requirement quietly grew two extra layers overnight.',
      a: ['Trim it back to the promise', 'Confirm what actually needs to ship.', 'Clean relief across the whole team.', -5, -3, 7, 13],
      b: ['Polish the extra layers quietly', 'Over-deliver to feel safe.', 'Pretty result, dangerously low fuel.', -10, -10, -4, 8],
      c: ['Park extras for next week', 'Protect today’s finish line.', 'Focused and calm.', -4, 3, 7, 10],
    },
    {
      title: 'The Fatigue Dip',
      desc: 'Even small choices feel like lifting wet concrete.',
      a: ['Take a real recovery window', 'Refill before you stall out.', 'Sharpness returns in the next block.', -7, 15, 9, 3],
      b: ['Power through on fumes', 'Ignore every signal to slow down.', 'Messy edits, frayed mood.', -9, -13, -9, 10],
      c: ['Switch to one mechanical task', 'Keep moving without frying.', 'Small steady progress.', -5, 2, 6, 9],
    },
    {
      title: 'Almost Clear',
      desc: 'Two fires are out. One last commitment remains standing.',
      a: ['Lock in a clean final push', 'Give it one focused sprint.', 'It snaps together cleanly.', -8, -7, 5, 15],
      b: ['Procrastinate the final 10%', 'Hover over minor tweaks.', 'Keeps the burden alive longer.', -7, -3, -4, 4],
      c: ['Ask for a quick second pair of eyes', 'Catch blind spots fast.', 'Saves an hour of guessing.', -5, -2, 7, 12],
    },
    {
      title: 'Closing Open Loops',
      desc: 'The noise is dying down. Time to tie off the loose ends.',
      a: ['Send the finished deliverable', 'Let "good enough" cross the line.', 'Huge weight lifts off your chest.', -5, -3, 9, 14],
      b: ['Keep adjusting after the deadline', 'Chase perfection past the buzzer.', 'Steals recovery without reward.', -7, -8, -5, 5],
      c: ['Write tomorrow’s calm 3-item list', 'Keep chaos from returning.', 'Clear horizon ahead.', -4, 6, 9, 9],
    },
    {
      title: 'Quiet After the Storm',
      desc: 'You close the tabs one by one. Silence feels earned.',
      a: ['Celebrate what actually shipped', 'Notice how much you handled.', 'Grounded pride settles in.', -2, 8, 10, 9],
      b: ['Immediately start another sprint', 'Fill the quiet before it lands.', 'High output, zero rest.', -5, -9, -3, 12],
      c: ['Turn off the lights and unplug', 'End the run on your own terms.', 'Deep, steady exhale.', -1, 12, 10, 4],
    },
  ],
});
