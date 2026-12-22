import type { ScenarioCategory, ScenarioTemplate } from '../types/game';

interface CompactBeat {
  title: string;
  desc: string;
  a: [string, string, string, number, number, number, number];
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
  title: 'Running on Thin Margin',
  introLine:
    'Your bank app is sitting there waiting for you to stop pretending the math is fine.',
  objectiveLabel: 'Financial Breathing Room',
  startingResources: { time: 72, energy: 70, stability: 65 },
  echoTurn1: {
    label: 'Hidden leak found',
    message: 'From Turn 1: Canceling those forgotten subscriptions actually freed up real cash.',
    stability: 7,
    progress: 8,
  },
  echoTurn5: {
    label: 'Exhaustion bill',
    message: 'From Turn 5: Working double shifts left your battery completely cooked.',
    energy: -6,
    stability: -4,
  },
  beats: [
    {
      title: 'Checking the Balance',
      desc: 'You finally open the bank statement instead of mentally estimating it.',
      a: ['Audit every recurring bill', 'Find what is quietly draining you.', 'Rough for twenty minutes, huge relief after.', -7, -5, 4, 13],
      b: ['Close the app for tonight', 'Protect your evening mood.', 'Quiet for now, exact same number waiting.', -4, 5, -4, 2],
      c: ['List your 3 essential costs', 'Separate survival from noise.', 'Drops the panic almost instantly.', -5, -2, 7, 9],
    },
    {
      title: 'Surprise Expense',
      desc: 'Something breaks during the absolute worst week of the month.',
      a: ['Call and ask for split payments', 'Ask before assuming they will say no.', 'They actually say yes to two smaller dates.', -6, -5, 5, 12],
      b: ['Put it off until next week', 'Keep the cash visible a bit longer.', 'Buys calm today, stacks stress later.', -5, 3, -5, 2],
      c: ['Trim one flexible category', 'Eat the hit cleanly.', 'Tight, honest, and totally doable.', -5, -3, 6, 10],
    },
    {
      title: 'The Extra Shift',
      desc: 'Extra money is on the table if you give up your sleep and evening.',
      a: ['Take half the shift window', 'Get a buffer without wrecking yourself.', 'Nice cushion, still standing upright.', -8, -7, 2, 13],
      b: ['Take the whole marathon', 'Chase max payout right now.', 'Cash goes up, your hands start shaking.', -11, -13, -6, 14],
      c: ['Skip it and save your energy', 'Stay sharp for better plays.', 'Less cash today, steadier week.', -3, 10, 7, 3],
    },
    {
      title: 'Expensive Dinner Invite',
      desc: 'Friends pitch a pricey dinner spot everyone else acts totally chill about.',
      a: ['Suggest a cheaper hangout', 'Risk the tiny awkward moment.', 'Two friends lowkey thank you for speaking up.', -4, 2, 7, 10],
      b: ['Go anyway and figure it out later', 'Avoid feeling left out.', 'Fun night, nasty sting checking the card.', -6, 3, -7, 1],
      c: ['Send a polite rain check', 'Stick to the plan you made.', 'Zero guilt, quiet confidence.', -3, 4, 6, 7],
    },
    {
      title: 'Mid-Month Squeeze',
      desc: 'Halfway through the month. Every small purchase hits louder now.',
      a: ['Pitch a quick freelance skill', 'Trade focus for a real buffer.', 'Someone replies needing help this week.', -9, -8, 3, 15],
      b: ['Grab every random gig in sight', 'Grind nonstop for relief.', 'Numbers move up, burnout piles up.', -12, -14, -8, 12],
      c: ['Set a daily spending floor', 'One simple rule beats constant guilt.', 'Decision fatigue drops fast.', -5, 4, 8, 9],
    },
    {
      title: 'Flash Sale Bait',
      desc: 'A huge discount pops up right after a brutal week. Classic timing.',
      a: ['Use a 48-hour wait rule', 'Let the craving cool off.', 'By morning you barely remember what it was.', -3, 2, 6, 10],
      b: ['Window-shop reviews for an hour', 'Stare at the cart instead of deciding.', 'Kills focus for zero gain.', -7, -4, -3, 2],
      c: ['Do a free reset instead', 'Reward effort without spending.', 'Feels good, bank account untouched.', -4, 9, 8, 5],
    },
    {
      title: 'A Decent Lead',
      desc: 'Someone mentions a small paid gig slightly outside your usual circle.',
      a: ['Send a sharp, honest DM', 'Throw your hat in quickly.', 'They book a quick chat for tomorrow.', -7, -5, 4, 15],
      b: ['Wait until your portfolio is spotless', 'Stall out of self-doubt.', 'Slot closes quietly overnight.', -6, 1, -5, 2],
      c: ['Ask a trusted friend first', 'Check if the scope is sketchy.', 'Saves you from hidden headaches.', -5, -2, 6, 9],
    },
    {
      title: 'Paperwork Pile',
      desc: 'Receipts, deadlines, and small refunds are rotting in an open browser tab.',
      a: ['Hit the highest-value item first', 'Grab the real win fast.', 'A quick refund finally lands.', -6, -5, 6, 13],
      b: ['Clear everything in one late night', 'Finish it all in one shot.', 'Clean inbox, wrecked morning.', -10, -11, -4, 10],
      c: ['Block 20 minutes tomorrow', 'Keep the chore contained.', 'Easy and manageable.', -4, 6, 5, 6],
    },
    {
      title: 'Building Some Margin',
      desc: 'The panic is easing up. One good habit turns survival into breathing room.',
      a: ['Automate a tiny weekly transfer', 'Make discipline boring and easy.', 'Even small consistency changes your mood.', -4, -2, 8, 12],
      b: ['Chase a risky quick return', 'Try wiping the gap overnight.', 'Heart racing, margin wobbles.', -6, -8, -9, 8],
      c: ['Review what actually worked', 'Keep the winners, drop the shame.', 'Way clearer map for next month.', -5, 3, 8, 9],
    },
    {
      title: 'End of the Month',
      desc: 'You close the spreadsheet with way steadier hands than you started with.',
      a: ['Set next month baseline now', 'Lock in momentum while it is fresh.', 'The fog stays gone.', -4, 4, 10, 11],
      b: ['Squeeze one last earning push', 'Milk every remaining hour.', 'Bigger buffer, emptier tank.', -6, -10, -3, 13],
      c: ['Step back and breathe', 'Let the numbers sit for a night.', 'Peace of mind returns.', -2, 10, 9, 4],
    },
  ],
});

export const relationshipScenario = buildCompactScenario({
  id: 'relationship-unsaid-thing',
  category: 'relationship',
  title: 'The Unsaid Thing',
  introLine:
    'Things have been weirdly quiet between you two longer than either of you planned.',
  objectiveLabel: 'Clarity & Trust',
  startingResources: { time: 74, energy: 70, stability: 66 },
  echoTurn1: {
    label: 'Honest tone',
    message: 'From Turn 1: Starting calm instead of swinging lowered the wall fast.',
    stability: 8,
    progress: 8,
  },
  echoTurn5: {
    label: 'Bottled tension',
    message: 'From Turn 5: Holding everything in finally hit like sudden exhaustion.',
    energy: -6,
    stability: -5,
  },
  beats: [
    {
      title: 'The Dry Reply',
      desc: 'A short text lands totally flat. No clue if it is tension or just a rough day.',
      a: ['Ask straight up what is going on', 'Be honest without attacking.', 'The weirdness drops immediately.', -5, -4, 6, 13],
      b: ['Overanalyze the text for an hour', 'Read every missing punctuation mark.', 'Your brain invents ten worse plots.', -7, -6, -7, 1],
      c: ['Give it air until tomorrow', 'Pick timing over panic.', 'You keep your cool.', -4, 6, 7, 5],
    },
    {
      title: 'Old Friction Pops Up',
      desc: 'A tiny scheduling mix-up drags an older unresolved argument back out.',
      a: ['Name the pattern calmly', 'Talk about the root, not just today.', 'Awkward for ten seconds, lighter after.', -7, -6, 5, 14],
      b: ['Drop every past receipt', 'Prove you are not the only issue.', 'The vibe freezes instantly.', -8, -8, -8, 2],
      c: ['Pause and reset the tone', 'Step back before voices climb.', 'Keeps the bridge standing.', -4, 3, 8, 8],
    },
    {
      title: 'Friends Ask for Tea',
      desc: 'Someone nearby asks for your side of the story, lowkey fishing for drama.',
      a: ['Keep it fair without trashing them', 'Share how you feel, skip the smear.', 'Respect stays intact.', -5, -3, 6, 10],
      b: ['Vent everything late at night', 'Feels great for ten minutes.', 'Wakes up feeling heavier.', -8, -8, -6, 2],
      c: ['Change the subject cleanly', 'Keep private stuff private.', 'Boundaries feel weirdly freeing.', -3, 5, 7, 8],
    },
    {
      title: 'Half-Typed Drafts',
      desc: 'You open the chat box. Three totally different paragraphs sit half-written.',
      a: ['Send the honest, shorter version', 'Own your part without over-explaining.', 'Typing dots show up almost immediately.', -5, -5, 6, 15],
      b: ['Rewrite it six times and delete', 'Wait for the flawless sentence.', 'Silence drags on another day.', -8, -5, -4, 2],
      c: ['Ask to talk in person', 'Tone actually survives out loud.', 'Both of you agree to meet.', -6, -3, 7, 12],
    },
    {
      title: 'The Real Talk',
      desc: 'Halfway through. The honest stuff is finally out in the open.',
      a: ['Listen without prepping a comeback', 'Hear what actually stung them first.', 'The wall cracks open cleanly.', -8, -7, 7, 16],
      b: ['Bottle your needs to keep peace', 'Smile and swallow it again.', 'Looks chill today, hurts tomorrow.', -6, -9, -7, 4],
      c: ['State one clear boundary calmly', 'Kind and firm in one breath.', 'Self-respect snaps back.', -5, -3, 9, 12],
    },
    {
      title: 'The Awkward Pause',
      desc: 'Neither of you knows how to act normal right after a heavy talk.',
      a: ['Do one small normal hangout', 'Rebuild warmth with actual action.', 'Real laughs sneak back in.', -6, -3, 7, 12],
      b: ['Over-apologize for literally everything', 'Erase yourself to rush comfort.', 'Leaves you weirdly drained.', -5, -7, -5, 4],
      c: ['Let things settle slowly', 'No need to force instant magic.', 'Steady ground holds.', -4, 6, 8, 8],
    },
    {
      title: 'Boundary Test',
      desc: 'A small moment hits that tests whether the new agreement actually sticks.',
      a: ['Follow through gently and directly', 'Actions beat nice promises.', 'Trust clicks up a notch.', -6, -4, 8, 14],
      b: ['Let it slide to avoid friction', 'Stay quiet one more time.', 'Old frustration flares right back.', -5, -3, -6, 2],
      c: ['Check in on how it felt', 'Treat repair like a team effort.', 'Feels way less fragile.', -4, -1, 7, 10],
    },
    {
      title: 'Battery Check',
      desc: 'Fixing things takes actual stamina. Caring this much gets tiring.',
      a: ['Be honest about your bandwidth', 'Say you need a quiet night.', 'They actually respect the clarity.', -4, 8, 8, 9],
      b: ['Keep showing up on 0%', 'Hide burnout behind politeness.', 'Brittle smile, cooked nerves.', -7, -11, -7, 5],
      c: ['Take an evening for yourself', 'Refill your own tank first.', 'You come back genuinely warmer.', -5, 13, 9, 6],
    },
    {
      title: 'Clearer Ground',
      desc: 'The air finally feels normal again. Now you pick what comes next.',
      a: ['Say what you appreciate out loud', 'Point out what works, not just flaws.', 'Both of you finally exhale.', -4, 2, 9, 12],
      b: ['Dig up old minor nitpicks', 'Double-check every corner.', 'Stirs dust better left alone.', -6, -6, -5, 2],
      c: ['Keep expectations realistic', 'Leave space for growth.', 'Grounded optimism holds.', -4, 5, 8, 9],
    },
    {
      title: 'Lighter Exit',
      desc: 'Whatever happens next, the silence does not run the show anymore.',
      a: ['Wrap up with honesty and warmth', 'No masks left on the table.', 'Real clarity feels earned.', -3, 6, 10, 10],
      b: ['Push for total certainty right now', 'Ask for promises nobody can guarantee.', 'Slight wobble near the finish.', -5, -7, -3, 8],
      c: ['Accept where you both stand', 'Let peace be the ending.', 'Steady and unburdened.', -2, 10, 9, 5],
    },
  ],
});

export const overwhelmScenario = buildCompactScenario({
  id: 'overwhelm-competing-fires',
  category: 'overwhelm',
  title: 'Too Many Fires',
  introLine:
    'Every single tab is screaming urgent at the same time. The real win is picking what waits.',
  objectiveLabel: 'Control & Follow-Through',
  startingResources: { time: 70, energy: 68, stability: 64 },
  echoTurn1: {
    label: 'Breathing room',
    message: 'From Turn 1: Dropping that low-stakes obligation kept your whole week alive.',
    stability: 7,
    progress: 8,
  },
  echoTurn5: {
    label: 'Multitasking tax',
    message: 'From Turn 5: Juggling every fire at once drained your focus hard.',
    energy: -7,
    stability: -5,
  },
  beats: [
    {
      title: 'Everything Is "Urgent"',
      desc: 'Three deadlines smash into the exact same afternoon window.',
      a: ['Rank by real consequence, not noise', 'Cut one fake emergency right away.', 'The wall turns into a staircase.', -6, -3, 8, 13],
      b: ['Try doing all three at once', 'Alt-tab every 90 seconds.', 'Lots of motion, zero progress.', -10, -10, -7, 4],
      c: ['Ask for one honest extension', 'Trade pride for oxygen.', 'They reply: "All good, send it Friday."', -4, 4, 8, 10],
    },
    {
      title: 'Curfew vs. Sprint',
      desc: 'The clock is slamming against a rule you cannot casually dodge.',
      a: ['Ship a lean working slice early', 'Finish the core before the buzzer.', 'Smaller than planned, actually done.', -8, -7, 5, 14],
      b: ['Push past the cutoff anyway', 'Gamble on sneaking extra time.', 'Adrenaline spikes, stability drops.', -9, -12, -8, 11],
      c: ['Hand off one piece to a friend', 'Share the load before cracking.', 'The sprint stays intact.', -5, 4, 7, 11],
    },
    {
      title: 'Ping Avalanche',
      desc: 'Every buzz rips your focus out of the one task that actually matters.',
      a: ['Mute everything for 45 minutes', 'Protect one clean focus block.', 'You beat three hours of fake work.', -6, -4, 7, 14],
      b: ['Keep checking "just in case"', 'Stay reactive all evening.', 'Scattered brain, rising annoyance.', -9, -8, -6, 3],
      c: ['Send one clear status note', 'Buy quiet with clear expectations.', 'Buzzing stops immediately.', -4, 2, 8, 9],
    },
    {
      title: 'The "Quick Favor"',
      desc: 'Someone asks for "just 20 minutes" right in the middle of your crunch.',
      a: ['Offer a shorter slot tomorrow', 'Be decent without sinking yourself.', 'They actually respect the honesty.', -3, 2, 8, 9],
      b: ['Say yes out of pure guilt', 'Put your own deadline dead last.', 'Twenty minutes magically becomes ninety.', -10, -9, -6, 2],
      c: ['Say no cleanly and kindly', 'Hold the line on your time.', 'Instant exhale.', -2, 5, 9, 8],
    },
    {
      title: 'Midpoint Blur',
      desc: 'Everything feels half-done. Motivation is running on fumes.',
      a: ['Knock out one tiny visible win', 'Close a single open loop.', 'Momentum flips right back on.', -6, -4, 7, 13],
      b: ['Keep juggling all five fronts', 'Refuse to drop a single ball.', 'Energy leaks out everywhere.', -11, -13, -8, 11],
      c: ['Step outside for ten real minutes', 'Break the tunnel vision.', 'Clearer head on return.', -5, 11, 9, 4],
    },
    {
      title: 'Scope Creep',
      desc: 'A simple task quietly grew two extra layers overnight. Classic.',
      a: ['Trim it back to what was promised', 'Check what actually needs to ship.', 'Huge relief across the whole board.', -5, -3, 7, 13],
      b: ['Polish the extra layers quietly', 'Over-deliver just to feel safe.', 'Pretty result, scary-low fuel.', -10, -10, -4, 8],
      c: ['Park extras for next week', 'Protect today finish line.', 'Focused and calm.', -4, 3, 7, 10],
    },
    {
      title: 'Fatigue Wall',
      desc: 'Even picking what to eat feels like lifting wet concrete right now.',
      a: ['Take a real recovery window', 'Refill before you stall out.', 'Sharpness returns next block.', -7, 15, 9, 3],
      b: ['Power through on fumes', 'Ignore every sign to slow down.', 'Sloppy edits, fried mood.', -9, -13, -9, 10],
      c: ['Do one easy mechanical task', 'Keep moving without burning out.', 'Small, steady progress.', -5, 2, 6, 9],
    },
    {
      title: 'Almost Clear',
      desc: 'Two fires are out. Only one last task is still standing.',
      a: ['Lock in one clean final push', 'Give it a sharp sprint.', 'Snaps together cleanly.', -8, -7, 5, 15],
      b: ['Stall on the last 10%', 'Hover over tiny tweaks.', 'Keeps the stress alive way longer.', -7, -3, -4, 4],
      c: ['Grab a second pair of eyes', 'Spot blind spots in five minutes.', 'Saves an hour of guessing.', -5, -2, 7, 12],
    },
    {
      title: 'Closing Open Loops',
      desc: 'The noise is finally dropping. Time to wrap the loose ends.',
      a: ['Hit send on the finished thing', 'Let good enough cross the line.', 'Massive weight drops off your chest.', -5, -3, 9, 14],
      b: ['Keep tweaking past the deadline', 'Chase perfection after the buzzer.', 'Eats recovery for zero reward.', -7, -8, -5, 5],
      c: ['Write tomorrow 3-item list', 'Stop chaos from sneaking back.', 'Clearer horizon ahead.', -4, 6, 9, 9],
    },
    {
      title: 'Quiet After the Storm',
      desc: 'You close the tabs one by one. The silence actually feels earned.',
      a: ['Acknowledge what you shipped', 'Give yourself credit for surviving it.', 'Solid, grounded pride.', -2, 8, 10, 9],
      b: ['Immediately start another sprint', 'Fill the quiet before it lands.', 'High output, zero rest.', -5, -9, -3, 12],
      c: ['Kill the lights and unplug', 'End the run on your own terms.', 'Long, steady exhale.', -1, 12, 10, 4],
    },
  ],
});
