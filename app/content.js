/* MyPuppy content: gremlins, levels, puppy school, quotes and "help me now" steps.
   {n} = the puppy's name, {N} = same at the start of a sentence, {g} = good reps this round.
   Methods are reward-based and match the guides on trymypuppy.com (ASPCA, VCA, AVSAB, AKC). */
window.CONTENT = {
  ages: [['8 to 9 weeks', 8], ['10 to 12 weeks', 11], ['3 to 4 months', 15], ['Over 4 months', 22]],

  /* engine: tap = timed round with two buttons, potty = countdown and trips, calm = seconds with the crate door shut, night = bedtime routine */
  gremlins: [
    {
      id: 'shark', name: 'Land Shark', problem: 'Biting', color: '#F7C9B8', engine: 'tap',
      hello: 'I live in {n}’s mouth. Fingers are my favourite.', rule: 'Toy good, skin boring.',
      good: ['Good!', 'Teeth on the toy'], bad: ['Ouch', 'Teeth on skin'], unit: 'toy bites', slip: 'nip',
      result: 'times {n} chose the toy', clean: 'No nips at all',
      freeze: { s: 10, title: 'Freeze. Toy still, hands away.', text: 'Look away and say nothing. Biting skin just got boring.', after: 'Offer the toy again.' },
      cues: { good: ['toy', '{N} grabs the toy!'], bad: ['nip', 'Teeth on your hand!'] }, idle: 'Get the toy moving…', next: 'Praise, then keep it moving.',
      life: 'Bites on skin today', chart: 'Bites a day', need: 'A long, soft toy',
      levels: [
        { t: 'Meet the toy', how: ['Wiggle a long toy along the floor, away from your hands.', 'Tap Good each time {n} bites the toy.', 'Teeth on skin? Tap Ouch and play stops for 10 seconds.'], tips: ['Keep the toy low and moving.', 'Hands behind the toy, not in front.', 'Let {n} win the toy sometimes.', 'Going wild? Slow the toy down.'] },
        { t: 'Closer to your hands', how: ['Hold the toy nearer the middle, so {n} bites closer to your fingers.', 'Tap Good for toy bites. Praise every one.', 'Skin? Tap Ouch. Same rule, every time.'], tips: ['Closer hands, slower toy.', 'Praise the choice, not the strength.', 'Missed twice? Hold the end again.'] },
        { t: 'Start and stop', how: ['Play for a few seconds, then hold the toy dead still.', '{N} lets go or pauses? Tap Good and start again.', 'Teeth move to your hand? Tap Ouch.'], tips: ['Still toy, boring toy.', 'The pause is the lesson.', 'Restart the second {n} settles.'] },
        { t: 'Real life', how: ['Walk around, sit down, stroke {n} with one hand, toy in the other.', 'Tap Good each time {n} picks the toy over hands and feet.', 'Let someone else in the house play this round too.'], tips: ['Move your feet slowly.', 'Toy ready before the teeth are.', 'Same rules for everyone at home.'] }
      ],
      help: { title: 'Biting right now', steps: ['Go still. Let your hand go limp. Pulling away makes it a chase.', 'Turn away for 10 to 20 seconds. No talking, no eye contact.', 'Offer a toy or a chew and praise the first good bite.', 'Bites again? If {n} has been awake for over an hour, it’s probably nap time. Crate or pen, with a chew.'], warn: 'a stiff body, hard bites, or growling over food or when touched. Stop and call your vet.' },
      guide: '/stop-puppy-biting/'
    },
    {
      id: 'puddle', name: 'Puddle Bandit', problem: 'Potty accidents', color: '#BFE0F2', engine: 'potty',
      hello: 'That rug looks lonely. I could help.', rule: 'Beat the clock, not the puppy.',
      life: 'Accidents', chart: 'Accidents a day', need: 'A lead and tiny treats',
      levels: [
        { t: 'One spot', how: ['Lead on, straight to the same spot. No playing yet.', 'Stand still and stay quiet for up to 3 minutes.', 'Treat within 2 seconds of finishing, right there.'] },
        { t: 'Add the words', how: ['Say “go potty” just as {n} starts.', 'Quiet until they finish, then treat and praise.', 'Play comes after, as the bonus.'] },
        { t: 'Stretch the gap', how: ['Keep trips after sleep, food and play.', 'In between, wait a little longer than last week.', 'Watch for sniffing and circling. That beats any timer.'] },
        { t: 'More freedom', how: ['Open one more room at a time.', 'Take {n} out first, then explore together.', 'An accident means one room back, not a telling-off.'] }
      ],
      help: { title: 'Accident right now', steps: ['Caught in the act? Calmly scoop {n} up and go outside. Treat if they finish there.', 'Found it later? Just clean it. {N} can’t link a telling-off to something already done.', 'Use an enzyme cleaner. Normal ones leave a smell that says “toilet here”.', 'Go out sooner next time. Accidents mean the gap was too long.'], warn: 'sudden accidents after dry weeks, straining, blood, or peeing very often. Call your vet.' },
      guide: '/potty-training-puppy/'
    },
    {
      id: 'howler', name: 'Midnight Howler', problem: 'Crying at night', color: '#E4DDF8', engine: 'night',
      hello: 'I sing at 2am. No requests, please.', rule: 'Same steps, same order, every night.',
      life: 'Wake-ups', chart: 'Wake-ups a night', need: 'The crate, next to your bed',
      steps: [
        ['Lights low', 'Dim the room and put exciting toys away. Voices down.'],
        ['Last potty trip', 'Same spot, no play. Wait for a pee, treat, straight back in.'],
        ['Crate beside your bed', '{N} settles faster when they can hear and smell you.'],
        ['Something to snuggle', 'A safe chew, or a blanket that smells of you or the litter.'],
        ['Goodnight, once', 'One calm word, lights off. If {n} stirs, let your fingers rest by the door.']
      ],
      levels: [
        { t: 'Right beside you', how: ['Do the five steps in the same order tonight.', 'Crate next to your bed, close enough to touch.', 'Tell the app how it went in the morning.'] },
        { t: 'Settle first', how: ['Same five steps.', 'Let {n} fuss for a few seconds before you reach over.', 'Real crying still gets a calm response.'] },
        { t: 'Longer stretches', how: ['Same five steps.', 'One quiet toilet trip if needed, then straight back.', 'No lights, no chat, no play.'] },
        { t: 'Their own spot', how: ['Same five steps.', 'Move the crate a little further away every few nights.', 'Two bad nights in a row? Move it back.'] }
      ],
      help: { title: 'Crying right now', night: true, steps: ['Been asleep for a few hours? It’s probably the toilet. Lead on, lights low, no talking. Pee, then straight back to bed.', 'Just went out? Rest your hand by the crate. One soft word is enough.', 'Too hot, too cold, or stuck in a blanket? Fix that quietly.', 'Wait for a second of quiet before you open the door, unless it’s the toilet.'], warn: 'panic, drooling, hurting themselves on the crate, being sick, or crying that’s new and won’t stop. Call your vet.' },
      guide: '/puppy-crying-at-night/'
    },
    {
      id: 'escape', name: 'Escape Artist', problem: 'Hates the crate', color: '#C6E8C9', engine: 'calm',
      hello: 'No crate has ever held me. Well, one. Briefly.', rule: 'Open the door before they ask.',
      chart: 'Longest calm time', need: 'The crate and a few treats',
      levels: [
        { t: 'Tiny doors', how: ['Toss a treat in. When {n} goes in, close the door and tap Start.', 'Sit right beside the crate.', 'Open it at the bell, before {n} asks.'] },
        { t: 'You move a bit', how: ['Door closed, then stand up and sit down again.', 'Next go, take two steps away and come back.', 'Open while {n} is still quiet.'] },
        { t: 'Out of sight', how: ['Step out of the room for a moment, then return.', 'No big goodbye, no big hello.', 'Leave a chew inside to make it worth it.'] },
        { t: 'Nap time', how: ['Use the crate after play and a potty trip, when {n} is sleepy.', 'Door closed, go about your day nearby.', 'Quiet pup? Let them sleep.'] }
      ],
      help: { title: 'Crate meltdown right now', steps: ['Check the basics: toilet, too hot, hungry, or very tired.', 'Sit beside the crate. Low voice, slow breathing.', 'Wait for one second of quiet, then open the door.', 'Next go, make it much shorter. Crying means that step was too long.'], warn: 'drooling, frantic scratching, or biting the bars. Stop crate practice and talk to your vet.' },
      guide: '/crate-training-puppy/'
    },
    {
      id: 'sock', name: 'Sock Thief', problem: 'Chewing and stealing', color: '#D9F0C9', engine: 'tap',
      hello: 'You had two of these. Now you have a mystery.', rule: 'Swap it, never chase it.',
      good: ['Swapped!', '{N} let go'], bad: ['Ran off', 'Or held on tight'], unit: 'swaps', slip: 'getaway',
      result: 'times {n} swapped', clean: 'No getaways',
      freeze: { s: 5, title: 'Don’t chase. Sit down.', text: 'Rustle a treat and look at the floor. Chasing is the best game in the world. Don’t play it.', after: 'Offer the swap again.' },
      cues: { good: ['free', '{N} drops it!'], bad: ['run', '{N} runs off with it!'] }, idle: 'Hold a treat by their nose…', next: 'Give the toy back. That’s the magic bit.',
      life: 'Things stolen today', chart: 'Things stolen a day', need: 'Two toys and tiny treats',
      levels: [
        { t: 'Boring toy, great treat', how: ['Give {n} a dull toy. Hold a treat by their nose.', '{N} lets go? Tap Swapped, treat, then hand the toy back.', 'Ran off? Tap Ran off and sit down. No chasing.'], tips: ['Treat at the nose, not above it.', 'Always give the toy back.', 'Never pull it from their mouth.'] },
        { t: 'Say it first', how: ['Say “drop”, wait one second, then show the treat.', 'Tap Swapped when {n} lets go.', 'Hand the toy back every time.'], tips: ['One “drop” is enough.', 'Word first, treat second.', 'Let the word do more of the work.'] },
        { t: 'Better loot', how: ['Use a toy {n} really likes.', 'Say “drop”, then treat from your other hand.', 'Bigger prize, better treat.'], tips: ['Good loot deserves good pay.', 'Holding on? Better treat.', 'Keep it a game.'] },
        { t: 'Real socks', how: ['Use a safe household thing, like a knotted old towel.', 'Say “drop” from a step away.', 'Then put real socks where noses can’t reach.'], tips: ['Tidy floors beat fast reflexes.', 'Step away, same word.', 'Praise a drop you didn’t ask for.'] }
      ],
      help: { title: 'Stole something right now', steps: ['Don’t chase and don’t shout. Both make it a game.', 'Walk away and rustle a treat packet, or squeak a toy.', 'Swap: treat at the nose, take the item once {n} lets go.', 'Then put it out of reach and hand over a proper chew.'], warn: 'growling, freezing or snapping over an item. And if anything was swallowed, or it’s a battery, medicine, chocolate or xylitol, call your vet now.' },
      guide: '/stop-puppy-biting/#chewing'
    },
    {
      id: 'kanga', name: 'Kangaroo', problem: 'Jumping up', color: '#FBE3BE', engine: 'tap',
      hello: 'Your face is up there. I am going up there.', rule: 'Four paws on the floor gets the fuss.',
      good: ['Four paws!', 'On the floor'], bad: ['Boing', 'Paws came up'], unit: 'calm hellos', slip: 'jump',
      result: 'calm hellos from {n}', clean: 'Not one jump',
      freeze: { s: 5, title: 'Turn away. Arms folded.', text: 'Say nothing. Jumping just made you disappear.', after: 'Four paws down? Say hello again.' },
      cues: { good: ['floor', '{N} keeps four paws down!'], bad: ['jump', '{N} jumps up!'] }, idle: 'Take a step towards {n}…', next: 'Treat low, by the floor.',
      life: 'Jumps today', chart: 'Jumps a day', need: 'Tiny treats in a pocket',
      levels: [
        { t: 'One step hello', how: ['Take a step towards {n}. Four paws stay down? Tap Four paws.', 'Treat low, near the floor, so there’s no reason to jump.', 'Paws up? Tap Boing and turn away.'], tips: ['Treats arrive at floor level.', 'Be quick. Reward before the bounce.', 'Calm voice, calm paws.'] },
        { t: 'Through the door', how: ['Step out, come back in, stop.', 'Four paws? Tap and treat low.', 'Jump? Turn away and try again.'], tips: ['Come in like it’s nothing.', 'Toss a treat on the floor as you enter.', 'Boring entrances make polite dogs.'] },
        { t: 'Happy voice', how: ['Say hello with real excitement.', 'Four paws or a sit? Tap and treat.', 'Too much? Turn the voice down a notch.'], tips: ['More fuss, more practice.', 'Ask for a sit if you have one.', 'Reward the pause.'] },
        { t: 'Visitors', how: ['Lead on. Ask a friend to walk up.', 'Friend stops if paws come up, carries on when they’re down.', 'Tap for every polite hello.'], tips: ['Brief your visitor first.', 'Distance is your friend.', 'Short visits, big wins.'] }
      ],
      help: { title: 'Jumping right now', steps: ['Turn sideways and fold your arms. Don’t push {n} off: hands are a reward.', 'Wait for four paws. Then say hello, low and calm.', 'Toss a few treats on the floor to keep noses down.', 'Visitor at the door? Lead on, or behind a gate, until it’s calmer.'], warn: 'jumping with hard bites, or knocking over a child or older person. Use a gate and get help from a reward-based trainer.' },
      guide: '/puppy-behavior-problems/#jumping'
    }
  ],

  /* Puppy school: one-minute skills, same tap round */
  skills: [
    { id: 'name', t: 'Name', why: 'The start of everything else.', how: ['Say “{n}” once, in a happy voice.', '{N} looks at you? Tap Yes and treat.', 'No look? Tap Missed, move closer, try again.'] },
    { id: 'sit', t: 'Sit', why: '{N}’s way of saying please.', how: ['Treat at the nose, then slowly up and back.', 'Bottom touches the floor? Tap Yes and treat.', 'After a few, do it with an empty hand.'] },
    { id: 'down', t: 'Down', why: 'The first step to settling.', how: ['From a sit, lower a treat between the front paws.', 'Elbows on the floor? Tap Yes and treat.', 'Popped back up? Go slower.'] },
    { id: 'come', t: 'Come', why: 'The one that keeps them safe.', how: ['Say “{n}, come!” and run a few steps away.', '{N} reaches you? Tap Yes, big reward.', 'Never call them for a bath or a telling-off.'] },
    { id: 'leave', t: 'Leave it', why: 'For chicken bones and worse.', how: ['Close a treat in your fist. Let {n} sniff.', '{N} backs off? Tap Yes, treat from the other hand.', 'Add the words once it’s easy.'] },
    { id: 'stay', t: 'Stay', why: 'Patience, one second at a time.', how: ['Ask for a sit. Wait one second.', 'Still sitting? Tap Yes, treat, say “free”.', 'Add a second at a time.'] },
    { id: 'leash', t: 'Walk nicely', why: 'Save your shoulders.', how: ['Indoors, lead on, take three steps.', 'Lead still loose? Tap Yes, treat by your leg.', 'Tight lead? Stop. Go again when it’s slack.'] },
    { id: 'touch', t: 'Paws and ears', why: 'Vet visits get easier.', how: ['Touch one paw or ear for one second.', '{N} stays relaxed? Tap Yes and treat.', 'Pulls away? Tap Missed and go gentler.'] }
  ],

  quotes: {
    /* before a round: consistency, patience, showing up */
    before: [
      'Nobody trains a puppy in one go. They do it sixty seconds at a time, again and again.',
      '{N} isn’t counting your bad days. {N} is learning from your good minutes.',
      'Every calm, polite old dog was once a small shark with a patient human.',
      'You don’t need a perfect round. You need today’s round.',
      'The first rep feels pointless. The fortieth feels like magic. Same rep.',
      '{N} will copy whatever you do most. So let’s do the good thing most.',
      'Slow is fine. Stopping is the only speed that doesn’t work.',
      'You’ve spent longer than this choosing a film and then not watching it.',
      'Somewhere, a very good dog is asleep on a sofa because someone kept doing this.',
      '{N} has sharp teeth and a short memory. Repetition is the language that fits both.',
      'One round won’t change your puppy. It will change tomorrow’s round.',
      'Patience is a muscle. {N} is your personal trainer.',
      'You’re not fixing {n}. You’re showing {n}. That’s quicker, and kinder.',
      'Motivation comes and goes. Sixty seconds always fits.',
      'Habits are just rounds that somebody didn’t skip.',
      '{N} believes in you. {N} also believes in eating socks. But mostly you.',
      'Nobody remembers the day it clicked. Only that they kept going until it did.',
      'Do it tired. Do it badly. Just do it today.'
    ],
    beforeNight: [
      'Tonight isn’t a test. It’s practice for every quiet night after it.',
      'Boring is the goal. The more boring bedtime gets, the better everyone sleeps.',
      '{N} left a whole litter to sleep in your house. Be the calm bit.',
      'Same five steps. {N} can’t read a clock, but {n} can read a pattern.'
    ],
    beforePotty: [
      'Every trip outside is one less story about the rug.',
      'Nobody claps when you use the bathroom. {N} deserves better.',
      'Right spot, right time, right treat. Do that enough and {n} does the rest.'
    ],
    /* great: praise the puppy by name, make its effort real */
    great: [
      '{N} just worked out that listening pays. That’s a quick learner you’ve got.',
      'Look at {n}. Right choice after right choice, and nobody made them.',
      'Clever puppy. Clever teacher. {N} gets the treat, though.',
      '{N} is learning faster than most of us learned to share.',
      'Tell {n} they’re brilliant. Out loud. It counts as training.',
      '{N} put real effort in there. Small dog, big brain.',
      'That’s not luck. That’s {n} paying attention to you.',
      'One day someone will ask how {n} got so good. Remember this minute.',
      '{N} did that with a brain the size of a lemon. Imagine next month.'
    ],
    best: [
      'Best round yet. {N} didn’t get lucky. {N} got practice.',
      'New record. Somebody’s been paying attention, and it’s {n}.',
      '{N} just beat yesterday’s {n}. That’s the only puppy worth beating.'
    ],
    /* fine: close, one more rep makes the difference */
    fine: [
      'A river doesn’t carve a valley in an afternoon. It just keeps turning up.',
      'Bread looks like a mess until the last ten minutes. {N} is still rising.',
      'Nobody hears the practice. They only hear the song. One more?',
      'This is the rep where it starts to stick. The next one is where it holds.',
      'You’re one round from your best round. You always are.',
      'Stairs don’t care how fast you climb. That was a step.',
      'Half of that was {n} thinking about it. Thinking comes just before doing.',
      'A path through grass takes a lot of walks. You just made it clearer.'
    ],
    /* low: take the sting out, invite another go */
    low: [
      'Every great dog has a terrible round behind it. That’s one ticked off.',
      'You fell off your first bike too, and nobody sold the bike.',
      'Seeds look like nothing happening. Then they don’t. Water it once more.',
      '{N} got it wrong and you stayed calm. That was the lesson.',
      'The gremlin won that one. It has never won a week.',
      'Guitar strings hurt before they sing. One more go?',
      'Nobody’s keeping score of the bad ones. Only of whether there was a next one.'
    ],
    rest: [
      '{N} is full up. Brains grow while they nap, so let this one land.',
      'Stop while it’s still fun. That’s how {n} wants tomorrow’s round.',
      'That’s plenty for one day. Good trainers know when to put the treats away.'
    ]
  },

  /* what the puppy says at home, by situation */
  says: {
    first: ['So this is where we train? I like the rug.', 'Hi. I’m {n}. I do my own stunts.'],
    morning: ['Morning. I’ve hidden nothing.', 'You’re up! I’ve been up for ages. Well, minutes.', 'Breakfast, then genius.'],
    day: ['I sat down on my own just then. Did you see?', 'Is it my turn yet?', 'I found a smell. It’s mine now.', 'One round and I’ll stop staring at your socks.', 'I’ve been good for almost a minute.'],
    evening: ['I have the zoomies and no regrets.', 'One round before the sofa?', 'It’s the biting hour. Quick, get the toy.'],
    night: ['I’m not tired. I’m just resting both eyes.', 'Is it a bedtime story or a bedtime treat?'],
    done: ['Did you see me today? I was amazing.', 'Training’s done. Now watch me nap professionally.', 'Same again tomorrow?'],
    away: ['You’re back! I kept your spot warm.', 'Where have you been? Doesn’t matter. Play?', 'I forgot nothing. I forgot a little. Let’s go.'],
    pet: ['Left a bit. Perfect.', 'Yes. This. Forever.', 'I’d roll over but I haven’t learned that one.', 'Do the ears.'],
    ball: ['Got it! Again!', 'Ball is life.', 'I brought it back. Mostly.'],
    locked: ['Three days and I’m already cleverer. Keep going?', 'I was just getting good at this.']
  },

  titles: ['Professional sock thief', 'Head of ankle inspections', 'Senior shoelace consultant', 'Chief zoomies officer', 'Director of naps', 'Assistant to the postman', 'Crumb recovery specialist', 'Regional sniffing manager', 'Certified lap warmer', 'Junior land shark, reformed', 'Minister for biscuits', 'Night-shift supervisor']
};
