/** The Wishing Well: down the Old Well to the place where the wishes land, and then a good deal further.
 *  What is chosen here is remembered. Every flag has an entry in choices.ts that says what came of it. */
import type { Quest } from '../../engine/types'
import { act, ask, bring, dun, kill, opt, pay, quest, survey, talk, when, work } from './kit'

export const WELL: Quest[] = [
  quest('well_1', 'A Penny for It', 'Intermediate', 'well', 'hearthmere', 'elder_maren', 30, { any: [{ total: 220 }, { combat: 30 }] }, 'Elder Ottoline dropped a penny down the Old Well sixty years ago. This morning it came back.',
    [
      talk('elder_maren', 'It was on the step this morning, under the milk. My own penny. I know it’s mine because I bit it before I threw it, and there’s the tooth.', 'There’s a note wrapped round it. “SORRY FOR THE DELAY. WE ARE DOING OUR BEST. W.O.” I have drunk out of that well all my life, and it has never once written to me.', 'I am too old to go down a well, dear. You’re exactly the right age.'),
      survey('hearthmere', 20), bring('bowstring', 30, 'Bring 30 bowstrings to twist into a rope'), bring('oak_logs', 20, 'Bring 20 oak logs to mend the windlass'),
      talk('winch', 'DOWN? Nobody wants DOWN. Forty years I’ve worked this bucket, and it’s all been pennies down and nothing up.', 'Mind your elbows. It’s a long way. It’s longer than the rope is, so don’t think about that.'),
      ask('winch', ['The well goes past. After a while, there are stars at the bottom of it. “Everybody throws one in on the way,” says Old Winch. “It’s the custom. What’ll you wish for?”'], [
        opt('“To find out where I come from.”', 'You let go of the penny. It was a long time before you heard it land. “Good one, that,” said Old Winch. “Heavy.”', 'wish_home'),
        opt('“For everybody up there to be all right.”', 'You let go of the penny. “They mostly put a name in it,” said Old Winch. “Everybody. Well, now.” And he blew his nose.', 'wish_all'),
        opt('“A sandwich.”', 'You let go of the penny. “THANK you,” said Old Winch. “Forty years. You wouldn’t believe how tired you can get of true love.”', 'wish_sandwich'),
      ]),
      talk('winch', 'There she is. PENNYFALL. Every penny that anybody ever dropped in water with a wish on it, this is where it lands.', 'That’s not a hill. That’s last Tuesday.'),
    ], pay(6000, 'cartography:2500 fletching:2000', 'casket_1:2 wishpenny:10'), 'At the bottom of the Old Well there’s a town, and it has been raining pennies there for two hundred years.'),

  quest('well_2', 'The Wish Office', 'Intermediate', 'well', 'pennyfall', 'adeline', 45, { quest: 'well_1' }, 'There are forty thousand wishes waiting and four people to see to them, and one of the four is a bear.',
    [
      talk('adeline', 'Take a ticket. Oh! You’re a PERSON. I do beg your pardon. We never get them. We only get what they want.', 'Adeline Groat, Postmistress. A wish comes down on the penny. We read it, and then somebody goes and sees to it. That’s all a wish is, dear. It’s somebody else being asked.', 'We used to manage. Then the old ones started to come back to us, with REFUSED stamped on them. Nobody who works here has got a stamp.'),
      talk('tuppence', 'I do the nets! A penny comes down, and you catch it, and you try not to get hit on the head. That last bit’s the hard bit.', 'Only the drifts are full of things now. The purses have started eating. I got bitten by a PURSE.'),
      kill('snap_purse', 25), act('mining.old_penny', 40, 'Dig 40 old pennies out of the drift'),
      talk('farthing', 'Good afternoon. Do mind the step. There isn’t a step. I only say it so that people will look where they’re going.', 'A small girl with the measles wished that I could talk. I came down here to say thank you, and I’ve never been able to find out who to say it to. Tea?'),
      ask('adeline', ['The pile of wishes goes up into the rafters. There are two of you who can climb. Adeline Groat looks at the top of it, and then at the bottom. “Where would you start?” she says.'], [
        opt('“With the oldest. They’ve waited the longest.”', 'She pulled out the one at the very bottom, and the whole pile came down a bit. It said: I WISH IT WOULD STOP RAINING. “Well,” said Adeline Groat, “it did.” She looked happier than she had all day.', 'oldest_first'),
        opt('“With the easiest. More people get something.”', '“A button,” she read. “A hot dinner. A button. Somebody to say good night to. A button.” By supper time you could see over the top of it.', 'easiest_first'),
      ]),
      bring('unposted_wish', 15, 'Bring back 15 unposted wishes, from wherever they’ve blown to'),
    ], pay(14000, 'mining:5000 attack:3500 defence:3500', 'casket_2:1 wishpenny:20', { mods: { 'gold.monster': 2 }, modText: '+2% gold from monsters' }), 'Four people and one ladder. It’s going to take a while, but the pile has started to go down.'),

  quest('well_3', 'Be Careful', 'Intermediate', 'well', 'hearthmere', 'wilf', 45, { quest: 'well_2' }, 'Wilf is eight and a half. On Tuesday he wished that his brother would go away. On Wednesday there was only one bed.',
    [
      talk('wilf', 'I didn’t MEAN it. He broke my boat. He said that he didn’t, and he DID.', 'I said, I wish you’d go away. I had a penny and it was right by the well. And now Mum’s only putting out one bowl. She doesn’t know there were two. I’m the only one who knows there were two.', 'He’s called Ned. You’ve got to say it, or it goes.'),
      talk('adeline', 'Those ones come down burnt at the edges. We never grant them. We put them in a drawer and wait for the child to come back and say sorry, and they always do, by tea time.', 'Somebody has been into the drawer. Somebody has GRANTED it. Look at that. “As per your instructions.” What horribly neat handwriting.', 'If he’s anywhere, he’s in Lost Property. They’ll have him down as an umbrella. You will need to fill in some forms.'),
      act('inscription.letters', 40, 'Fill in 40 forms, and sign them all at the bottom'), kill('lost_clerk', 25, 'Get past 25 Lost Clerks'),
      ask('adeline', ['There’s a boy at the desk marked LOST PROPERTY, kicking the legs of his chair. He’s got a ticket on a string round his neck. “Did he say sorry?” says Ned. “About the boat?”'], [
        opt('“He can’t stop saying it.”', 'Ned thought about that. “It was me,” he said. “I did break it.” Then he said, “Don’t tell him I said.” Then he said, “You can tell him.”', 'ned_sorry'),
        opt('“He’s the only one who remembered you.”', '“The ONLY one?” said Ned. He went very quiet. Then he ran for the bucket so fast that Old Winch had to sit on it.', 'ned_remember'),
      ]),
      talk('wilf', 'He’s BACK. He’s been back for one minute and he’s had my pudding.', 'Mum put out two bowls. Then she stopped, with the spoon, as if she’d forgotten something. And then she put her hands on our heads and just left them there.', ['ned_sorry', 'We’re building a new boat. It’s mostly his fault, so it’s mostly his boat, but I’m the captain.'], ['ned_remember', 'He makes me say his name every night before the candle goes out. Just in case. Then he says mine.']),
    ], pay(20000, 'inscription:6000 strength:5000 hitpoints:4000', 'casket_2:2 wishpenny:25', { mods: { 'xp.combat': 2 }, modText: '+2% combat experience' }), 'Ned is home. But somebody down there has started to grant wishes exactly as they’re written.'),

  quest('well_4', 'The Small Print', 'Advanced', 'well', 'pennyfall', 'adeline', 60, { quest: 'well_3' }, 'It began as two lines at the bottom of a form. It’s nine feet tall now, and it has a stamp.',
    [
      talk('adeline', 'It’s my own fault. When I took over I wrote two lines on the bottom of the form. “A wish cannot be undone. A wish cannot be passed on.” I was very young, and I was very upset at the time.', 'It was to keep people safe. And every time that somebody got hurt, I put another line on it. I never crossed any out. I think it can read now.', 'It lives down in the cellar, with everything that it’s ever turned down. We call it the Refused Drawer. It hasn’t been a drawer for a long time.'),
      kill('unfiled_wish', 30, 'Catch 30 Unfiled Wishes before it can stamp them'), kill('drain_knight', 25), dun('drawer', 1), kill('small_print', 2, 'Argue with the Small Print, twice more'),
      ask('adeline', ['It’s all over the floor, in strips. The very first strip has got its hands up. It says: WE WERE ONLY TRYING TO STOP ANYBODY GETTING HURT. Adeline Groat gives you the scissors. Then she thinks about it, and gives you the pen as well.'], [
        opt('Use the scissors. No more small print.', 'Snip. The rules went up the chimney, one after another, and the whole office breathed out. There was one small bit left at the end with nothing written on it. It climbed up your sleeve and went to sleep.', 'print_cut'),
        opt('Use the pen. Write it a fair one.', 'You wrote one line, in big letters: ASK FIRST. It read it. It read it again, with its finger under the words. Then it folded itself up until it was very small, and climbed up your sleeve, and went to sleep.', 'print_fair'),
      ]),
      talk('farthing', 'That’s a clause, I believe. A very young one. They’re perfectly all right if somebody brings them up properly.', 'It seems to have decided that you’re somebody.'),
    ], pay(60000, 'slayer:9000 magic:9000 defence:9000', 'casket_3:1 drawer_key:2 wishpenny:50', { pet: 'clause', mods: { 'dmg.boss': 1 }, modText: '+1% damage to bosses' }), 'Forty thousand wishes are free to go. One of them is sixty years old and in a child’s writing, and Adeline Groat won’t let anybody open it.'),

  quest('well_5', 'What Ottoline Wished', 'Advanced', 'well', 'pennyfall', 'tuppence', 45, { quest: 'well_4' }, 'There’s one wish that the Postmistress won’t let anybody read. Tuppence has read it.',
    [
      talk('tuppence', 'I’m not NOSY. I’m thorough.', 'It’s been opened and shut so many times that it’s gone soft. It says, I WISH MY SISTER PENNY WOULD COME HOME. And there’s another one pinned on behind it, and that one’s all burnt at the edges.', 'That one says, I WISH PENNY WOULD GO AWAY. It’s the same writing.'),
      talk('elder_maren', 'There were two of us, dear. I haven’t said that out loud since I was ten.', 'She followed me everywhere. That’s all she ever did. I wanted to go to the fair with the big girls, and I had a penny.', 'Nobody remembered her. Not even my mother. I put her blue cup out every night for a year, and my grandmother never once asked me who it was for.', ['quest:act2_10', 'It was never her chair. I told you that, on the beach, and it was true. But I used to put the cup in front of it.']),
      survey('pennyfall', 50), bring('bear_tea', 6, 'Bring 6 pots of Mr. Farthing’s tea. It’s going to be that sort of talk'),
      talk('adeline', 'So you’ve read it. Everybody reads it. I keep meaning to hide it better.', 'I came down with the penny. I was six. Mr. Farthing found me in the drift with one shoe on. I said that I wanted to go home, and the old Postmistress showed me the form. “A wish cannot be undone.” She was crying, poor soul. She thought that it was a rule.', 'I was Penny, then. But a groat is worth four of those. I thought that if I was going to have to be worth something, I had better see to it myself.', 'And when she died and I got the pen, I wrote her two lines out again, so that I could stop wondering.'),
      ask('adeline', ['She’s holding the soft one, and folding it, and unfolding it. She hasn’t asked you anything. She looks about six.'], [
        opt('“She put your blue cup out every night for a year.”', 'Adeline Groat put both of her hands flat on the counter. “The one with the chip?” she said. And then she said, “This is an OFFICE. We get forty thousand letters. You would think that somebody could have TOLD me.”', 'told_cup'),
        opt('Say nothing, and put the kettle on.', 'You made it the way that the bear does, with too much honey. She drank all of it. “She was ten,” she said, after a while. “I’ve been cross with a ten-year-old for sixty years.”', 'told_tea'),
      ]),
    ], pay(40000, 'archaeology:8000 brewing:8000 cooking:6000', 'casket_2:3 wishpenny:30', { mods: { 'xp.artisan': 1 }, modText: '+1% artisan experience' }), 'There’s one sister at the bottom of the well and another at the top, and there’s a bucket.'),

  quest('well_6', 'Up or Down', 'Advanced', 'well', 'pennyfall', 'winch', 60, { quest: 'well_5' }, 'The bucket holds one. Somebody will have to go to somebody.',
    [
      talk('winch', 'It’s a one-person bucket. ONE. There’s a little brass plate.', 'All my life I’ve carried pennies. I’d like to carry HER. I’ve oiled the wheel. I’ve oiled the bucket. I’ve oiled my hat.'),
      act('smithing.steel_bar', 60, 'Smelt 60 steel bars for a chain that will hold'), bring('silk', 12, 'Bring 12 silk for a cushion'), act('cooking.cress_sandwich', 20, 'Make 20 cress sandwiches. It’s a long way'),
      ask('winch', ['The chain’s ready and the cushion’s in. Old Winch has got both hands on the wheel, and he’s looking at you. “Well?” he says. “Who’s going to who?”'], [
        opt('“Bring Penny up. She ought to see the Vale.”', 'It took all afternoon. At the top there was an old lady with a blue cup. Nobody said anything clever. “You got tall,” said Penny. “You got OLD,” said Ottoline. Then they were both laughing too much to stand up.', 'penny_up'),
        opt('“Take Ottoline down. She ought to see what Penny made.”', 'She went down with her eyes shut and her bag on her knees. At the bottom was a whole town with its hat off. “I thought that you’d DIED,” said Ottoline. “I thought that you were CROSS,” said Penny. Then she showed her everything. She even showed her the filing.', 'ottoline_down'),
      ]),
      talk('adeline', ['penny_up', 'I had forgotten about sky, dear. It’s a lot, isn’t it? It just keeps on.'], ['ottoline_down', 'She has tidied my desk. Sixty years, and she walked in and tidied my desk. I’ve never been so happy in my life.'], 'I shall go on here, of course. Somebody has to read them. But Sundays are Sundays.', 'Oh, and I looked yours up. The one that you dropped on the way down.',
        ['wish_home', '“To find out where I come from.” Well, it’s been granted already. You come from Winnow. Somebody found you in the barley and gave you breakfast. That’s all that it takes, dear. That’s where anybody comes from.'],
        ['wish_all', '“For everybody up there to be all right.” We haven’t got a box that’s big enough. So we’ve all taken a bit of it each. It’s being seen to. I wanted you to know that it’s being seen to.'],
        ['wish_sandwich', '“A sandwich.” It’s cress. I did cut the crusts off.']),
    ], pay(90000, 'smithing:14000 cooking:12000 construction:9000', 'casket_3:2 cress_sandwich:20 wishpenny:60', { mods: { 'xp.all': 2 }, modText: '+2% experience in everything', title: 'Friend of the Office' }), 'Two sisters, one bucket, and every Sunday from now on.', [
      { when: 'penny_up', name: 'Sundays at the top', outro: 'On Sundays there are two old ladies on the bench by the Old Well, and neither of them will let the other one finish a story.' },
      { when: 'ottoline_down', name: 'Sundays at the bottom', outro: 'On Sundays the bucket goes down with one old lady in it, a cushion and a pie. Old Winch no longer tells people that it’s for pennies.' },
    ]),

  quest('well_7', 'The Stair in the Sand', 'Grandmaster', 'well', 'farfall', 'pim', 120, { quest: 'act2_10', all: [{ quest: 'well_6' }] }, 'The tide has gone out and left a stair. Pim has been sitting on the top step for a week with a blanket, in case somebody’s cold.',
    [
      talk('pim', 'It goes down. I can’t see the bottom, and I can see EVERYTHING.', 'Stars can hear each other, you know. It’s like people in the next room. And there’s one down there who’s never said anything. I don’t think that they know they’re allowed.', 'I said hello. I’ve been saying it all week.'),
      talk('keeper_anu', 'There is a star on my chart that I have always taken for a blot. It has a number. It has never had a light.', ['end_mend', 'You mended the line. I can hear it from here, and so can whatever is down there. I think it is what woke them.'], ['end_go', 'You let the line go, and the sky has been holding its own hand ever since. I don’t suppose that it had one to spare for the bottom.'], 'The lamplighters went round once, right at the beginning. I think that they ran out of matches.'),
      act('firemaking.moon_candle', 60, 'Dip 60 batches of Moon Candles, for the stair'), kill('hush_dragon', 20, 'Move 20 Hush Dragons off the steps'), bring('moon_candle', 60, 'Put one on every step: bring 60 Moon Candles'),
      talk('adeline', 'It’s the same well, dear. It’s all one hole. We’re only half way down it.', 'Things go past us sometimes. Big ones, that are too heavy to catch. I’ve often wondered what was down there, wanting them.'),
      ask('pim', ['The candles go a long way down, and then they stop, because that was the last candle. It’s very dark after that. Pim has got hold of your sleeve, and isn’t very bright.'], [
        opt('“Stay up here, and keep a light on for me.”', '“I can do THAT,” said Pim, and got bright enough to read by. “I’m GOOD at that. That’s what I’m FOR.”', 'pim_stays'),
        opt('“Come with me. I’d like the company.”', '“Down there?” said Pim. “With you?” Pim thought about it. “All right. But we have to hold hands. It’s not for me. It’s for the dark. It gets worried.”', 'pim_comes'),
      ]),
    ], pay(10000000, 'firemaking:120000 prayer:90000 slayer:90000', 'casket_4:5 star_fragment:20', { mods: { 'dmg.all': 1, 'hp.pct': 1 }, modText: '+1% damage and health' }), 'The stair goes down past the end of the rope, and past the last thing that anybody ever dropped. It’s called the Low Dark. Nobody has ever been there.'),

  quest('well_8', 'The Low Dark', 'Grandmaster', 'well', 'lowdark', 'clause', 150, { quest: 'well_7', region: 'lowdark' }, 'Something has been catching the wishes that were too heavy for anybody else. It has caught all of them, and it’s still hungry.',
    [
      talk('clause', 'RE: THE DARK. Please find enclosed: the dark.', 'There are three sorts of thing down here. (1) Things that eat light. (2) Things on the stair. (3) Things that were never lit. We are advised to begin with (1).', ['print_fair', 'I ASKED FIRST. It said that nobody ever had.'], ['print_cut', 'I have looked for the rules about this. I am blank on both sides. I find that I am quite excited.']),
      kill('lampeater', 40), kill('stair_thing', 40), act('mining.cold_star', 60, 'Dig 60 cold stars out of the dark'), kill('unlit', 40),
      when('pim_comes', talk('pim', 'They’re not dead. They’re not even asleep. Nobody ever told them that they were ON.', 'I told one. It went “oh”. It was a very small “oh”, but I heard it.')),
      when('pim_stays', talk('pim', 'I can see you! You’re the dot! I’m waving. Are you waving? You should wave.', 'I haven’t blinked since you went down. I didn’t know if I was allowed to.')),
      act('foraging.glimmer', 60, 'Gather Glimmer 60 times, so that you can see what you’re talking to'), kill('the_want', 1, 'Stand in front of The Want'),
      ask('clause', ['It’s bigger than the dark that it’s in. Every wish there ever was has gone past it, and it has never had a penny of its own. It says, so quietly that all the candles lean over: “I WANT.” It doesn’t know the end of the sentence. Nobody has ever asked it.'], [
        opt('“What do you want?”', 'It had its mouth open to eat you. It left it open, thinking. “I WANT,” it said, and it stopped, and it started again, in a much smaller voice. “I want it to be my turn.”', 'want_asked'),
        opt('“So do I. All the time.”', 'It looked at you for so long that a candle went out. “DOES IT STOP?” it said. “No,” you said. “But it’s better with two of you.”', 'want_same'),
      ]),
      kill('the_want', 3, 'It’s still hungry. Stay with it, 3 more times'),
    ], pay(14000000, 'attack:120000 strength:120000 defence:120000 ranged:120000 magic:120000', 'casket_4:8 talent_star:1 cold_star:60', { mods: { 'dmg.all': 2, 'dmg.boss': 2 }, modText: '+2% damage, and 2% more to bosses' }), 'It moved over. Underneath, where it had been lying curled up to keep it warm, there’s a star that nobody ever lit.'),

  quest('well_9', 'Oh, Look', 'Grandmaster', 'well', 'lowdark', 'pim', 180, { quest: 'well_8' }, 'Nobody has ever lit a star before, or not while anybody was watching. Nobody’s sure what you use.',
    [
      talk('pim', 'It’s got everything. It’s got points. It’s just never had anyone go, “Oh, LOOK.”', 'That’s what does it, you know. It isn’t matches. Somebody has to look up and be glad that it’s there.'),
      bring('cold_star', 100, 'Build it a nest: bring 100 cold stars'), bring('bottled_dawn', 10, 'Show it how it’s done: bring 10 Bottled Dawns'), work('firemaking', 200, 'Light 200 fires, all the way up the stair'), act('minstrelsy.ninth', 40, 'Sing it awake: play the ninth song 40 times'),
      talk('adeline', 'Forty thousand and eleven, as of this morning. All granted. And every one of them had a thank-you with it that nobody knew where to send.', 'So we’ve brought them, dear. It took eleven trips.'),
      talk('elder_maren', 'Everybody’s on the stair, dear, all the way to the top, in their good coats. The Jarl is holding a goblin’s hand. I don’t think that either of them has noticed.', ['penny_up', 'Penny has brought the whole office up with her, and down again. The bear’s in charge of the sandwiches.'], ['ottoline_down', 'I came by the bucket. I’ve got quite good at the bucket.'], 'Go on, then. They’re all looking.'),
      ask('pim', ['It flickers. Then it catches. For the first time since there was a bottom to things, there’s a light on down there. “New stars get to grant ONE,” whispers Pim. “It’s the only rule that was ever real.” Everybody on the stair is looking at you.'], [
        opt('Give it to the two sisters. They’re owed a summer.', 'The light went up the well like a bell. At the top of it two girls ran out of a gate, one six and one ten, with a penny between them. They had the whole of the summer. It took about a minute. Then they were old again, and out of breath, with grass all over their shoes.', 'light_sisters'),
        opt('Give it to the eight who came before you.', 'Eight people came down the stair in the wrong clothes for the weather. Ansel, who sold it twice. Brid, Corin, Dace, Edda, Fenn, Garet and Hale. They looked at you. They looked at each other. “Well?” said Brid. “Is nobody going to put the KETTLE on?”', 'light_eight'),
        opt('Give it to Pim.', '“Oh,” said Pim. “OH.” There was somebody sitting on the next step down, about the same size, glowing slightly and very cross about the sand. “Is this your inside?” it said. “It’s very dark. Who DUSTS it?”', 'light_pim'),
        opt('Give it to The Want.', 'You put it in both its hands. “IS THIS MINE?” it said. “Yes.” “ALL OF IT?” “Yes.” It was quiet for so long that somebody coughed. Then it broke the wish in half, very carefully, and gave you the bigger bit.', 'light_want'),
      ]),
      talk('keeper_anu', 'Eight thousand and four.', 'It is very low down, and it is a little crooked, and I am not going to lose my place again.'),
    ], pay(25000000, 'hitpoints:220000 firemaking:180000 minstrelsy:150000 stargazing:150000 mining:150000', 'casket_4:12 talent_star:4 drowned_star:10', { mods: { 'xp.all': 4, 'dmg.all': 2, 'hp.pct': 2 }, modText: '+4% experience in everything, +2% damage and health', title: 'Lighter of the Last Star' }), 'There’s a light on at the bottom of everything.', [
      { when: 'light_sisters', name: 'One Whole Summer', outro: 'There are two old ladies in Winnow with grass stains on their good shoes. The new star is called Penny, and neither of them will say whose idea that was.' },
      { when: 'light_eight', name: 'Nine for Supper', outro: 'The long table in Winnow has nine places at it, and all nine get used. It’s extremely loud. The new star hasn’t got a name yet, because nobody can agree.' },
      { when: 'light_pim', name: 'The Same Size', outro: 'There are two of them on the last beach now, keeping things tidy. The new star is called Also. Pim chose it.' },
      { when: 'light_want', name: 'The Bigger Half', outro: 'It lives at the bottom of the stair, with half a wish and a blanket. If you shout down to it, it writes back. The new star is called Mine, and it lets everybody look.' },
    ]),

  // ------------------------------------------------------------ ten wishes off the pile
  quest('wish_rain', 'Both of Them', 'Beginner', 'well', 'hearthmere', 'tuppence', 25, { quest: 'well_2' }, 'Two wishes came down with one splash. One says PLEASE LET IT RAIN ON SATURDAY. The other one doesn’t.',
    [
      talk('tuppence', 'It’s the same SATURDAY. It’s the same VILLAGE. I’ve checked. They live over the road from each other.', 'Jack Tunn wants rain, because his hops are down to string. Mistress Tack wants it dry, because she’s got forty yards of wedding on the grass.'),
      ask('tuppence', ['Tuppence holds up both pennies. “I can only send one lot of weather,” she says. “Unless you’re REALLY good at magic.”'], [
        opt('Send the rain.', '“Hops it is,” said Tuppence, and crossed out SATURDAY on the calendar, and wrote WET.', 'rain_wet'),
        opt('Keep it dry.', '“Wedding it is,” said Tuppence, and crossed out SATURDAY on the calendar, and wrote NICE.', 'rain_dry'),
        opt('Rain on one side of the road only.', 'Tuppence stared at you. “You can DO that?” she said. She got the big calendar down. She’d never had to use the big calendar.', 'rain_both', { needs: { skills: { enchanting: 30 } } }),
      ]),
      when('rain_wet', bring('tide_rune', 120, 'Bring 120 Tide Runes for a proper downpour')), when('rain_wet', talk('tack', 'I have forty yards of wet linen and a very clear idea of whose fault it is.', 'She got married in a barn. In a tablecloth. She says that it was the best day of her life. I have never been so insulted.')),
      when('rain_dry', bring('gale_rune', 120, 'Bring 120 Gale Runes to blow the clouds out to sea')), when('rain_dry', talk('jack', 'That’s not a brewery any more. It’s a shed with a sad man in it.', 'I went to the wedding. Somebody gave me a cup of tea. TEA. I had two. Don’t tell anybody.')),
      when('rain_both', bring('tide_rune', 80, 'Bring 80 Tide Runes for the left')), when('rain_both', bring('gale_rune', 80, 'Bring 80 Gale Runes for the right')), when('rain_both', talk('jack', 'It stops at the middle of the road. I’ve been stood here for an hour with one foot on each side.', 'She waved at me. From the dry bit. I waved from the wet bit. Thirty years, and that’s the first time either of us has waved.')),
    ], pay(9000, 'runecrafting:3000 brewing:2500 tailoring:2500', 'casket_1:3 wishpenny:12'), 'It was Saturday, and there was weather.', [
      { when: 'rain_wet', name: 'A Good Year for Hops', outro: 'The hops are over the roof. Mistress Tack has sent you a bill for forty yards of linen, and hemmed the bill.', items: [['hedge_cider', 6]] },
      { when: 'rain_dry', name: 'A Good Day for It', outro: 'There wasn’t a cloud. Jack Tunn has named a very small and bitter beer after you.', items: [['linen', 24]] },
      { when: 'rain_both', name: 'Mind the Middle', outro: 'It rained on one side of the road and not on the other. People still come to look at the line.', items: [['hedge_cider', 3], ['linen', 12]] },
    ]),

  quest('wish_goblins', 'Dear Well', 'Intermediate', 'well', 'copperfang', 'tuppence', 35, { quest: 'well_2', region: 'copperfang' }, 'It’s a very long wish and it’s been written by a committee. It starts, DEER WEL, WE WOOD LIKE.',
    [
      talk('tuppence', 'It’s the goblins. They threw in a chicken as well, in case it wasn’t enough. I’ve got a CHICKEN now.', 'They’ve crossed out “gold” and “more gold” and “a hat for everybody”. There’s only two left at the end. One’s A BOOK. The other one’s A BARTH.'),
      ask('bram', ['Old Bram reads all of it, and hands it back by one corner. “They’ve underlined both,” he says. “They’ll have had a fight about it. What are you going to give them?”'], [
        opt('A book.', '“None of them can read,” said Old Bram. He looked at the letter again. “One of them can write,” he said. “I suppose that it’s a start.”', 'goblin_book'),
        opt('A bath.', '“Oh, thank heaven,” said Old Bram. “I live downwind.”', 'goblin_bath'),
      ]),
      when('goblin_book', act('inscription.letters', 30, 'Write a book for goblins: 30 pages, with mostly pictures')), when('goblin_book', bring('parchment', 40, 'Bring 40 parchment, because they’ll want to write one back')),
      when('goblin_bath', bring('steel_bar', 25, 'Bring 25 steel bars for a bath that they can’t break')), when('goblin_bath', bring('raw_trout', 30, 'Bring 30 raw trout. They’ve asked if it can have fish in it')),
      talk('bram', ['queen_mudge', 'Queen Mudge came down for it herself, with a chicken under each arm. She said a speech. It was mostly about the chickens.'], ['king_snick', 'King Snick came down for it himself. He said it was quite nice. Then he went behind a rock and cried.'], ['goblin_book', 'They’ve been at it all night. I can hear them. One reads, and all the rest go “OOOOH”.'], ['goblin_bath', 'They’ve been in it since Tuesday. They take turns. There’s a rota. The one who can write did the rota.'], 'Don’t tell them that I asked.'),
    ], pay(16000, 'inscription:4500 smithing:4500', 'warren_key:4 casket_2:1 wishpenny:18'), 'DEER WEL, THANK YOO.', [
      { when: 'goblin_book', name: 'Chapter One', outro: 'The goblins have written a book back. It’s called THE GOBLIN WHO WAS RITE, and it’s about a goblin who was right.', items: [['parchment', 25]] },
      { when: 'goblin_bath', name: 'Behind the Ears', outro: 'It turns out that some of the goblins are blue.', items: [['steel_bar', 15]] },
    ]),

  quest('wish_pies', 'Somebody Say Something', 'Intermediate', 'well', 'copperfang', 'bram', 40, { quest: 'well_2', region: 'copperfang' }, 'I WISH THAT SOMEBODY WOULD TELL ME WHAT THEY REALLY THINK OF MY PIES. It’s signed with a thumb. It’s a very big thumb.',
    [
      talk('bram', 'I’ve taken up baking. A man needs something soft.', 'Everybody says “Mm”. That’s all. “Mm.” You’d say “Mm” if you were being strangled. So I asked the well, and the well sends YOU.', 'Go on. It’s beef. It’s mostly beef.'),
      ask('bram', ['You bite it. It bites back. Something in it is definitely a rivet. Old Bram is standing there with his cap in his hands, and he’s got flour in his beard.'], [
        opt('“It’s the worst thing that I have ever eaten.”', 'It went very quiet. “Right,” said Old Bram. Then he pulled up two stools and got a pencil from behind his ear. “Right. START at the START.”', 'pies_honest'),
        opt('“Mm.”', '“MM!” said Old Bram. He was so happy that he hugged you, and it hurt. “I’ll make you SIXTY,” he said.', 'pies_kind'),
      ]),
      when('pies_honest', act('cooking.berry_pie', 40, 'Bake 40 berry pies beside him, slowly, so that he can copy')), when('pies_honest', bring('hen_egg', 20, 'Bring 20 eggs. He’s been leaving out the eggs')),
      when('pies_kind', kill('moss_troll', 20, 'Get rid of sixty pies: feed them to 20 Moss Trolls')), when('pies_kind', bring('goblin_charm', 15, 'The goblins want the rest. Collect 15 goblin charms for them')),
      talk('bram', ['pies_honest', 'Try that. It’s only an apple one.', 'NOBODY has ever had seconds before. I’m going to have to sit down.'], ['pies_kind', 'They’ve all GONE? In a DAY?', 'I’ve ordered a bigger oven. And I’ve ordered more beef. And I’ve ordered more rivets, but that’s for work. I think that’s for work.'], 'It’s a good trade, baking. You can’t eat a sword.'),
    ], pay(15000, 'cooking:6500 smithing:3500', 'casket_2:1 wishpenny:18'), 'Old Bram bakes on Thursdays.', [
      { when: 'pies_honest', name: 'Seconds', outro: 'Old Bram’s apple pie took second prize at Winnow. He says that the judge had something wrong with him.', items: [['berry_pie', 30]] },
      { when: 'pies_kind', name: 'Mm', outro: 'The goblins have built a wall out of them. In three hundred years somebody will dig it up, and be very puzzled.', items: [['hunters_pie', 10]] },
    ]),

  quest('wish_dad', 'Home for Supper', 'Intermediate', 'well', 'coast', 'tilda', 45, { quest: 'well_3', region: 'coast' }, 'It’s chalk on a flat stone, because she hadn’t got a penny. I WANT MY DAD TO COME HOME FOR HIS SUPPER.',
    [
      talk('tilda', 'That’ll be little Hetty, from the end cottage. Tam went out with the herring boat two winters ago, and we got back an oar.', 'We’ve stopped looking. She hasn’t. She’s got his plate on the side with another plate on top of it.'),
      kill('corsair', 30, 'Ask 30 Marrow Corsairs whether they picked anybody up'), work('fishing', 80, 'Fish 80 times off the harbour, with your ears open'),
      talk('marlowe', 'I know where he is. He’s four miles up the coast, mending nets. He’s calling himself Smith.', 'He lost the boat. It wasn’t his boat. Three families were in it for the money. So he got out of the water and he walked the other way. It happens more than you would think.'),
      ask('tilda', ['He’s thinner than his picture. He keeps on mending the net while you talk to him. “Is she well?” he says. “They’re better off. You can tell them that you couldn’t find me.”'], [
        opt('“She’s got a plate over your plate. Come home.”', 'He put the net down. He picked it up. He put it down. “Is it the one with the fish on?” he said. Then he couldn’t say anything else, so you walked with him.', 'dad_walked'),
        opt('Go back, and tell them where he is.', 'Hetty’s mother listened to all of it. She took her apron off. She put her boots on. “Four miles,” she said. “FOUR MILES,” and she took the oar with her.', 'dad_fetched'),
      ]),
      talk('tilda', ['dad_walked', 'He stood outside the door for an hour. Then Hetty opened it to put the cat out. She said, “It’s cold now, but you can have it.”'], ['dad_fetched', 'You could hear it from the harbour. Then you couldn’t hear anything, and that was worse. Then all three of them came down the coast road in the dark, holding on to the same oar.'], 'The other families? They’ve said that he can work it off. Somebody said “five years”. Somebody else said “Tam, you great fool,” and that was the end of the meeting.'),
    ], pay(18000, 'fishing:6500 attack:4500 sailing:3000', 'casket_2:2 wishpenny:20', { mods: { 'xp.fishing': 2 }, modText: '+2% Fishing experience' }), 'Tam is home, and there are three plates out.', [
      { when: 'dad_walked', name: 'It’s Cold Now', outro: 'Tam has got a new boat, and it belongs to four families. It’s called the Other Plate.', items: [['fish_stew', 12]] },
      { when: 'dad_fetched', name: 'Four Miles', outro: 'There’s an oar over the fireplace in the end cottage. It’s there as decoration, and it’s there as a warning.', items: [['swordfish', 25]] },
    ]),

  quest('wish_dragon', 'A Real One', 'Intermediate', 'well', 'hearthmere', 'wilf', 40, { quest: 'well_3' }, 'I WANT A DRAGON. A REAL ONE. NOT A TOY ONE. I KNOW THE DIFFRENCE. NED, AGED SIX.',
    [
      talk('wilf', 'It’s Ned’s birthday on Friday, and he’s told EVERYBODY. He’s told the milkman. He’s cleared out the shed.', 'He’s measured it. The shed. He says that it’ll be all right if it sits down.'),
      ask('tuppence', ['Tuppence has got the slip pinned to the wall. She’s looking at it as if it might go off. “We’ve got big newts,” she says. “Or you could ... you know. Get one.”'], [
        opt('A big newt, with wings sewn on. He’s six.', '“He’ll never know,” said Tuppence. She looked at the slip. “He’ll definitely know,” she said. “Get a nice one.”', 'dragon_newt'),
        opt('He asked for a real one. Get him a real one.', 'Tuppence wrote GRANTED on it in very shaky writing. “Is it a big shed?” she said.', 'dragon_real', { needs: { combat: 60 } }),
      ]),
      when('dragon_newt', kill('well_newt', 25, 'Interview 25 Well Newts for the job')), when('dragon_newt', bring('silk', 6, 'Bring 6 silk for the wings')),
      when('dragon_real', kill('ice_drake', 12, 'Ask 12 Ice Drakes if they’ve got anything smaller')), when('dragon_real', bring('steel_bar', 40, 'Bring 40 steel bars for a stronger shed')),
      talk('wilf', ['dragon_newt', 'It’s a newt. It’s a newt in a CARDIGAN.', 'Don’t tell him. He KNOWS. He told me. He says that it’s pretending to be a newt so nobody’s scared.'], ['dragon_real', 'It’s burnt the shed. It’s frozen the other shed. It sleeps on his FEET.', 'Mum says that it can stay if it does the ice for the milk. She says it’s no worse than Ned.'], 'It’s my birthday in June. I’m just telling you.'),
    ], pay(15000, 'hunter:6000 crafting:5000', 'casket_2:1 wishpenny:18'), 'Happy birthday, Ned.', [
      { when: 'dragon_newt', name: 'In Disguise', outro: 'The dragon’s name is Kevin. He’s doing extremely well at pretending to be a newt.', items: [['pelt_wolfhide', 10]] },
      { when: 'dragon_real', name: 'No Worse Than Ned', outro: 'The dragon’s name is Kevin. Winnow hasn’t had a fox in the henhouse since, or a tax collector.', items: [['dragon_scale', 4]] },
    ]),

  quest('wish_cock', 'Three in the Morning', 'Beginner', 'well', 'hearthmere', 'hob', 30, { quest: 'well_2' }, 'Thirty-one pennies came down on the same night, and they all said the same thing. PLEASE MAKE THAT COCKEREL STOP.',
    [
      talk('hob', 'Three in the morning. Every morning. I’ve got eleven thousand bees, and he’s woken up all of them.', 'He belonged to Old Marrin, who did the night baking. Marrin got up at three, so HE got up at three. Marrin died in the spring.', 'I don’t think that anybody’s told him.'),
      act('hunter.pheasant', 30, 'Practise on something slower: catch 30 Copper Pheasants'), act('stargazing.newmoon', 30, 'Sit up with him for 30 watches'),
      ask('hob', ['It’s three in the morning. He’s on the bakery roof, with his chest out. He crows, and then he looks at the bakery window. He waits. It stays dark. He looks at you.'], [
        opt('Light the oven. Somebody ought to bake.', 'You lit it. The window went yellow. He looked at that for a long time, and then he tucked his feet up and went to sleep. He’s only ever needed to do it once.', 'cock_oven'),
        opt('Take him to Pennyfall. Mr. Farthing doesn’t sleep.', 'He crowed all the way down, and it echoed. At the bottom there was a bear with a lamp, putting the first kettle on. “Ah,” said Mr. Farthing. “Good morning.” Nobody had said it to him for months.', 'cock_bear'),
      ]),
      when('cock_oven', act('cooking.bread', 60, 'Bake 60 loaves, starting at three')), when('cock_bear', bring('wheat', 80, 'Bring 80 wheat. He eats like a horse')),
      talk('hob', ['cock_oven', 'He does it once, the light goes on, and he stops. ONCE. And there’s hot bread at four. I don’t know why we didn’t think of it.'], ['cock_bear', 'It’s so quiet. I slept until SEVEN. I woke up and I thought that I’d died.', 'I miss him a bit. Don’t put that in a letter.'], 'He was only checking, you know. That’s all that it ever was. He was making sure somebody was up.'),
    ], pay(8000, 'cooking:3000 stargazing:2500 hunter:2500', 'casket_1:3 wishpenny:12'), 'Winnow is asleep.', [
      { when: 'cock_oven', name: 'Hot Bread at Four', outro: 'There’s a rota for the oven. Thirty-one people are on it, and all of them are better for it, and none of them will admit it.', items: [['bread', 60]] },
      { when: 'cock_bear', name: 'The First Kettle', outro: 'Pennyfall never had a morning before. Now it’s got one. It’s at three.', items: [['bear_tea', 4]] },
    ]),

  quest('wish_box', 'Do Not Open This', 'Intermediate', 'well', 'pennyfall', 'farthing', 40, { quest: 'well_4' }, 'It’s a small tin box with a penny stuck to the lid. I WISH THAT NOBODY WOULD EVER OPEN THIS.',
    [
      talk('farthing', 'It came down last night, and it was very well tied. I’ve put it on the shelf where I can see it.', 'I ought to say that I haven’t looked. I ought also to say that I’m a bear, and I can’t do knots.', 'The clerks have been asking for it. They would like to know what sort of box it is. They’re very interested in sorts.'),
      kill('lost_clerk', 30, 'Keep it away from 30 Lost Clerks'),
      ask('farthing', ['It’s only you and the bear and the box. It rattles when you pick it up. It’s quite a good rattle. The knot would come undone if you so much as looked at it.'], [
        opt('Open it.', 'It was full of small things with labels on. A thimble: TOOK THIS FROM MISTRESS TACK, 1ST JOB, SORRY. A spoon. A medal. A baby’s shoe: THIS WAS A MISTAKE, I THOUGHT IT WAS A PURSE. It’s Rook’s writing. There are sixty of them.', 'box_open'),
        opt('Leave it shut.', 'You put it back on the shelf and had your tea. After a bit somebody coughed, behind you, in the doorway. It was Rook. “You didn’t look,” said Rook. “EVERYBODY looks. I would have looked.”', 'box_shut'),
      ]),
      when('box_open', work('thieving', 60, 'Put 60 things back without being seen')),
      when('box_shut', bring('gold_bar', 5, 'Bring 5 gold bars for a better lock. “A proper one,” says Rook')),
      talk('rook', ['box_open', 'Somebody’s been putting things BACK. All over the village. On the right shelf. It’s the finest work I ever saw.', 'Mistress Tack was wearing her thimble this morning. She didn’t say a word to me. She just held it up.'], ['box_shut', 'I’ll tell you what’s in it. No. I won’t. But I’ll tell you that it’s all got labels on.', 'I’m going to take them back myself. One a week. I’ve worked it out, and I’ll be done when I’m seventy.'], 'I said that I was retired. I only hadn’t finished.'),
    ], pay(22000, 'thieving:9000 defence:4500', 'casket_2:2 wishpenny:22', { mods: { 'xp.thieving': 2 }, modText: '+2% Thieving experience' }), 'It was a tin box, and Rook would rather that you didn’t go on about it.', [
      { when: 'box_open', name: 'All of It, Put Back', outro: 'Sixty people in Winnow found something that they’d given up on. Nobody has asked. Everybody has started leaving their doors open.', gold: 8000 },
      { when: 'box_shut', name: 'One a Week', outro: 'On Mondays something turns up on somebody’s windowsill. It’s going to take a good few years. Everybody pretends to be asleep.', items: [['treasure_map_2', 2]] },
    ]),

  quest('wish_forget', 'The Man on the Bench', 'Advanced', 'well', 'pennyfall', 'farthing', 50, { quest: 'well_4', region: 'highlands' }, 'I WISH THAT I COULD FORGET WHAT I DID. It was granted twenty years ago, exactly as it was written.',
    [
      talk('farthing', 'He’s been on that bench for as long as I’ve had the shop. He’s very nice. He’s got no idea who he is.', 'I give him a bun at eleven. He says “thank you”, and he says “have we met?”, and I say “not yet”. We’ve got rather fond of it.'),
      talk('bench', 'Good morning. Have we met?', 'I did something, you know. I don’t know what it was. I only know that it was so bad that I paid a penny not to have done it.', 'I look at people when they go past, and I wonder whether it was them.'),
      bring('unposted_wish', 25, 'Go through 25 unposted wishes for one in the same handwriting'), survey('highlands', 40),
      talk('dorrit', 'That’s AMOS’S writing. That’s Amos! Where did you get this?', 'He left the top gate open, the night of the big snow. Eleven sheep went over the edge in the dark, and he went out after them, and he never came back.', 'They’d landed in a DRIFT. We dug them out in the morning. They were all fine. They were a bit cross. We’ve been looking for Amos for twenty years.'),
      ask('farthing', ['He’s on his bench. He’s got half a bun, and he’s giving the crumbs to a newt. He looks up. “Good morning,” he says. “Have we met?”'], [
        opt('“You’re Amos. The sheep were all right.”', 'He held on to the bench. It all came back, and you watched it come, every bit of it, and it was dreadful, and then the last bit came. “ALL of them?” said Amos. “Even DUCHESS?”', 'amos_told'),
        opt('“Not yet.” Sit down, and share the bun.', 'You sat there until the lamps went on. “I’ve got a feeling that it was all right in the end,” he said, all of a sudden. “Whatever it was.” “So have I,” you said.', 'amos_rest'),
      ]),
      when('amos_told', talk('dorrit', 'He came up the hill with his hat in his hands, and he’d got a whole speech ready. And Duchess bit him.', 'That’s how she says hello. He cried like a baby. I’ve put him on the top gate.')),
      when('amos_rest', talk('dorrit', 'He’s warm? He’s got a bun? And he’s happy?', 'Then you leave him be. I’ll come down on market days and sit on the bench. I’ll say, “Good morning. Have we met?”')),
    ], pay(36000, 'ranching:9000 prayer:7000 cartography:5000', 'casket_3:1 wishpenny:28', { mods: { 'xp.ranching': 2 }, modText: '+2% Ranching experience' }), 'Eleven sheep, one gate, and twenty years.', [
      { when: 'amos_told', name: 'Even Duchess', outro: 'Amos shuts the gate at night. Then he goes back and checks it. Then Duchess goes and checks him.', items: [['wool', 60]] },
      { when: 'amos_rest', name: 'Not Yet', outro: 'There are three of them on the bench on market days: a bear, a herder, and a very nice man who thinks that they’ve only just met.', items: [['bear_tea', 5]] },
    ]),

  quest('wish_bear', 'Thank You for Having Me', 'Advanced', 'well', 'gallowmoor', 'farthing', 50, { quest: 'well_4', region: 'gallowmoor' }, 'Mr. Farthing has a wish of his own. He’s had it for fifty years, and he’s been too polite to mention it.',
    [
      talk('farthing', 'I have found her. The girl with the measles. It was in the old book, under M, for Measles.', 'She was five. She used to give me orders. I was a sentry, mostly. Once I was a bridge.', 'I should like to say thank you. I should like to be a bit less ... flat, first.'),
      bring('wool', 30, 'Bring 30 fleeces. He would like to be re-stuffed'), act('tailoring.wool_cloth', 20, 'Patch him up: weave 20 Woollen Cloth'), kill('nightblade', 20, 'See him safely across the moor, past 20 Nightblades'),
      ask('captain_hale', ['The Lantern Yard. Twenty recruits are standing in a row. Captain Hale turns round and sees who’s with you. All the colour goes out of the Captain’s face. “I,” says Captain Hale, very loudly, “have never seen that bear before in my LIFE.”'], [
        opt('“My mistake. He’s with me.”', '“Quite,” said Captain Hale. The recruits were sent for a run. It was a long run. When they had gone you looked at something interesting on the ceiling, and behind you nobody said anything at all for some time.', 'bear_cover'),
        opt('“Captain, this is Farthing. He’s reporting for duty.”', 'Nobody in the yard breathed. Then Captain Hale walked all the way down the line, and stopped, and saluted. “You’re late,” said Captain Hale. “Fifty years, sir,” said Mr. Farthing. “There were a lot of stairs.”', 'bear_told'),
      ]),
      talk('captain_hale', 'I had the measles. It was dark, and I was five. There was a noise in the wardrobe, and I told him to guard the door. He did. All night. I heard him say “Who goes there?”', 'Everything I’ve done since then has been me trying to be as brave as that bear.', ['bear_cover', 'You were very bad at pretending. Thank you.'], ['bear_told', 'The recruits have all brought theirs in now. There’s a RABBIT on the gate.'], ['spared_clerk', 'You covered for the clerk as well, I remember. Badly. It does you credit.'], ['told_hale', 'You told me the truth about the clerk, that time. I ought to have known that I couldn’t trust you with a bear.']),
    ], pay(38000, 'slayer:8000 tailoring:8000 defence:6000', 'slayer_mark:40 casket_3:1 wishpenny:28', { mods: { 'xp.slayer': 2 }, modText: '+2% Slayer experience' }), 'Mr. Farthing has said thank you.', [
      { when: 'bear_cover', name: 'With Me', outro: 'On the first of the month Captain Hale inspects the tea shop at Pennyfall. It’s official. It takes all afternoon.', items: [['slayers_brew', 4]] },
      { when: 'bear_told', name: 'Who Goes There', outro: 'The Lantern Order has a night watch of twenty bears, a rabbit and something that used to be a duck. Nothing has got past them.', items: [['slayer_mark', 25]] },
    ]),

  quest('wish_own', 'In Your Own Handwriting', 'Expert', 'well', 'pennyfall', 'adeline', 60, { quest: 'well_6', all: [{ quest: 'main_6' }] }, 'At the very bottom of the drift there are eight wishes tied together with string. They’re all in your handwriting, and you didn’t write them.',
    [
      talk('adeline', 'They came down one at a time, a good many years apart. I had always thought that it was somebody with a very long life.', 'I haven’t read them. They’re addressed to YOU. That is, they’re addressed “To whoever has it next.”'),
      act('mining.old_penny', 60, 'Dig down through the drift, 60 more times'), kill('lost_clerk', 30, '30 Lost Clerks have got them down as a duplicate. Explain'),
      talk('the_echo', 'We all threw one in. It’s the last thing you pass, on the way out of Winnow. You think: I might as well.', 'None of us told the others. How could we? But I have thought about it a lot, and I don’t believe any of us wished to win.'),
      talk('adeline', 'Shall I? “LET THEM HAVE BREAKFAST FIRST.” That’s the first one. “LET IT NOT BE RAINING.” “LET THEM LIKE THE HENS.” “LET SOMEBODY LAUGH AT ONE OF THEIR JOKES.”', '“LET THEM NOT WORRY ABOUT US.” That’s five. “DRY SOCKS.” “MORE TIME THAN I HAD.”', 'And this is the last one. Oh, dear. It just says, “LET IT BE THIS ONE.”'),
      ask('adeline', ['She ties up the string again. There’s a penny on the counter. She must have put it there. “There’s room on the string for a ninth,” she says.'], [
        opt('“Let there not have to be a next one.”', 'You wrote it down. She read it, and she didn’t say anything. She only put it in the tray marked TODAY.', 'next_none'),
        opt('“Let somebody find them, and be kind.”', 'You wrote it down. “Oh, that one’s easy,” said Adeline Groat. “She’s already up. She’s doing the hens.”', 'next_kind'),
        opt('“Two pairs of dry socks.”', 'You wrote it down. Adeline Groat laughed so much that she had to hold on to the counter. Then she got her knitting out.', 'next_socks'),
      ]),
    ], pay(120000, 'mining:20000 inscription:15000 hitpoints:15000', 'casket_3:3 wishpenny:40', { mods: { 'xp.all': 1 }, modText: '+1% experience in everything' }), 'There are nine on the string now, and all of them are for somebody else.', [
      { when: 'next_none', name: 'Today', outro: 'It’s still in the tray. Adeline Groat looks at it every morning and says, “So far, so good.”' },
      { when: 'next_kind', name: 'Already Up', outro: 'In Winnow, every night, a very old lady puts out one more plate than there are people. Somebody asked her to, once. She can’t think who.' },
      { when: 'next_socks', name: 'Dry Socks', outro: 'There are two pairs in a drawer at the Wish Office, and they’ve got a label on them. TO WHOEVER HAS IT NEXT. There’s no rush.' },
    ]),
]
