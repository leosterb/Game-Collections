# Game Collections

A touch-friendly collection of HTML5 games. The site uses static files and relative links, so it works at a GitHub Pages project URL without a build step.

## Fiesta Clash

[Play Fiesta Clash](https://leosterb.github.io/Game-Collections/games/fiesta-clash/) or open the [standalone HTML file](games/fiesta-clash/index.html). Pick two portraits or roll the dice, then press **Fight!** The first fighter to win **two rounds** wins the match. Use **1** through **8** to pick fighters on the initial screen, **Enter** to start and **P** to pause.

- **Auto** is the default. Watch the computer play both sides. The opening turn alternates between rounds. Each match and rematch starts at **1x** speed. Tap the speed button for **2x**.
- **Manual → 1 Player** lets you take on the computer in real time.
- **Manual → 2 Players** lets two people play on the same keyboard or touchscreen.

| Player | Move left / right | Jump | Hold to block | Punch | Kick | Special |
| --- | --- | --- | --- | --- | --- | --- |
| P1 | A / D | W | S | J | K | L |
| P2 | ← / → | ↑ | ↓ | 1 | 2 | 3 |

Player 2 can use the number pad or number row. On a touchscreen, use the direction pad and attack buttons. Tap the fullscreen icon for landscape play. If the browser blocks fullscreen or orientation locking, the game can still rotate its layout on a portrait phone.

Rounds take place in a random order in El Nido (Palawan), Banaue (Ifugao) and at Mayon Volcano (Albay). A 1–1 score takes the fighters to the third arena. Each round restores both fighters to 100 HP and resets their energy. When the yellow meter fills, press Special in Manual. In Auto, the fighter uses the special on their next turn.

- **Attacks.** Normal attacks deal 7–10 base damage in Auto. In Manual a punch deals 8 and a kick deals 11. Walk over food in Manual, then press any attack button to throw it, even if the special meter is empty. A throw deals 12–17. Spaghetti weakens and slows the next attack. Cola knocks a fighter back.
- **Rare pickups.** Spaghetti, cola, burgers, fries, lumpia and halo-halo each have a 16% chance per pickup of turning giant. A cutscene introduces the giant item before the throw, which deals 26–30 base damage.
- **Call Mom.** A fighter hit by a giant item has a 45% chance to call their mom. She heals 16 HP or counters with a star worth 12 base damage. If the hit took the child to zero, a successful call always heals before the round ends.
- **Lola’s gifts.** Lola visits a random fighter between turns in Auto or during live play in Manual. An apple restores up to 20 HP. A cookie reduces damage by 20% for the rest of this round and the next. A banana boosts the next two attacks by 10%, carrying across rounds. The icons below the health bars count remaining rounds or attacks. All gifts reset for a new match.
- **Screen wake lock.** During a visible match the game requests a screen wake lock on supported browsers. Pausing, leaving or finishing releases it. Resuming requests it again. Device settings such as battery saver can override it.

In Manual, a special deals its damage in one hit even when the animation shows several strikes. In Auto, some specials hit multiple times.

| Fighter | Special | Effect |
| --- | --- | --- |
| Thia | Star Shower | Three falling stars |
| Samuel | Fire Dash | Two hits in a flaming dash |
| Abby | Bubble Pop | A bubble burst and a shield that absorbs up to 4 damage |
| Tara | Butterfly Spin | A three-hit spinning attack |
| Eli | Thunder Stomp | A ground shockwave |
| Matty | Wind Cutter | Two gusts of wind |
| Snow | Frost Bloom | Ice crystals that weaken and slow the next attack |
| Isyang | Leaf Rush | A flurry of leaves that also restores up to 4 HP |

The fighters and arenas are drawn in code. Sound effects and the Jersey 10 font are embedded in the HTML, which also includes the font license.

## Pulse Dash

[Play Pulse Dash](https://leosterb.github.io/Game-Collections/games/pulse-dash/) · [Setup, controls and camera requirements](games/pulse-dash/README.md)

Run through a neon city with full-body movements, touch buttons or keyboard controls. Try **Practice** to learn the moves. The camera is optional. Pose processing stays on your device. For motion play, use HTTPS or localhost, allow camera access, clear the area and supervise children.

## Math Hop

[Play Math Hop](https://leosterb.github.io/Game-Collections/games/math-hop/) or open the [standalone HTML file](games/math-hop/index.html). Tap a numbered lily pad or press **1**, **2** or **3** from left to right. The frog earns one star per question. There is no timer or penalty for trying again.

Pick addition, subtraction, multiplication, division or **Mix**. Each round has ten questions, with no negative answers or division remainders. The gear lets you choose **Easy** (up to 10, tables through 5), **Medium** (up to 20, tables through 10) or **Hard** (up to 100, tables through 12). Use **Hint** or **H** for a counting picture. You can switch operations or levels and return to an unfinished round while the page stays open.

At the end, replay the questions you missed or start a new round. The best number correct on the first try is saved separately for each operation and level in this browser. Review rounds leave that record intact.

## Bahay Natin

**[Download the Android APK](https://raw.githubusercontent.com/leosterb/Game-Collections/main/downloads/Bahay-Natin-Android.apk)** · Test build 1.0.1 · Android 8.0 or later

The APK installed on an Android 15 emulator, but WebView crashed during startup. Gameplay on a phone is still unverified. You can also [play in your browser](https://leosterb.github.io/Game-Collections/games/bahay-natin/). The app and browser keep separate saves.

[Bahay Natin](games/bahay-natin/index.html) is a Filipino dollhouse with a bedroom, living room, kitchen, wash area with a private bathroom, and backyard. Tap a portrait to select a child. Drag the child or tap a room and then its floor. Choose Clothes for ten complete looks, individual garments, shoes, extras and colors. Choose Hair for ten hairstyles and eight hair colors. Thia, Abby and Tara use the girls’ closet. Sam uses the boys’ closet. Each has its own hairstyles and outfits, with some shared everyday basics. Faces stay fixed. Each child keeps their hair when changing outfits. Original hair restores their first hairstyle and natural color. Take a break hides a child until you tap their portrait again.

Turn the screen sideways to play in landscape. On short screens the portraits and tools move to the side. If rotation is locked, tap the blue rotate button in portrait mode and tap it again to switch back.

In Edit, tap the lamp, TV, electric fan, rice cooker or watering can to change it. Tap the refrigerator to open the shared shelves. Choose Arrange to swap two pieces of furniture by tapping or dragging them. The kitchen counter, sink and bathroom stay in place. The question mark opens help and a furniture reset.

Press **Play** to watch the children look after themselves. Tap a portrait to follow one child and see their Food, Toilet, Sleep, Bath and Fun meters. Full bars mean they feel comfortable. Tap a meter to send the child to the table, private bathroom or bed early. They wait their turn if a spot is busy. They also visit the garden, water plants, rest and watch TV.

**Give children different activities.** Choose Thia, open **Fridge → Meals → Pizza**, then tap **Serve**. Tap Abby’s portrait and choose **Family → Bath → Splash!** while Thia eats. Their timers run independently. Select a child and tap the timer to stop just their activity. Finish or stop individual activities before a whole-family event or trip.

Tap **Status** in Play to see any child’s current activity, Food, Toilet or Diaper, Sleep, Bath, Fun and Health. Check on a sibling while a task runs without changing who is doing it. Tap **Pause** to take your time. Resume or close Status to continue. After a task, the labels above each child show the points they gained, up to 100 per meter. A full Food bar means the child has eaten enough.

**Sam is one year old.** He toddles, plays with a rattle on his mat, eats in a high chair and naps with his teddy. Tap his **Diaper** meter for a private change in Banyo. You can find his duck bib under **Clothes → Extras**.

Every meal leaves a plate at the sink. Footprints occasionally appear on the floor. The older children wash dishes and sweep automatically. If Sam is on his own, the house tidies itself after a few seconds. Tap **Chores** to find a helper. A star means the house is clean. The sink and the door marked CR are in **Banyo**.

In Play, tap the **sofa** and choose **Watch movie**. The children walk over, sit together and watch for 15 seconds. A full movie earns one star. The timer starts once everyone has arrived. Only one shared activity can run at a time. Tapping again cannot speed it up. **Stop** or **Edit** cancels it without a reward. Automatic care and chores keep the household going for free. Guiding a child to finish a task can earn stars.

Tap **Family** for meals, cuddles, dancing, hide-and-seek and more. Try **Baby Sam** for milk, crawling, first steps and following a sister. Tap the toys, radio, kitchen appliances, tub, TV, hoop or bench swing to see the choices. Plant carrots in **Family → Garden**, water twice, then harvest. Carrots from the garden or either shop make two servings of soup. Cooking rice and sharing a family meal are always free.

Take the jeepney from the **Map** to SABEL STORE, 7 Evelyn, the playground, school, beach or church. At the playground, the children automatically take turns on the slide, swing, basketball court and hopscotch squares. Tap a child and choose **Slide**, **Swing** or **Shoot** to guide a turn while the others keep playing. Free play earns no stars. At school, draw with a finger and tap **Done** after the countdown. Choose **Map** for another stop or **Home** to ride back. The house clock and needs pause during group activities and outings.

The family enters **Church** directly into a worship hall with a simple cross, an open Bible and musical instruments. Choose **Read together** to sit down with the family. Read for as long as you want. After ten seconds, tap **Done** to finish and save the next reading. The game cycles through 50 different verses from the public-domain [World English Bible](https://ebible.org/web/) before returning to the first one. All verses are available offline. Choose **Sing together** for a family song.

In Play, open **Fridge** or tap the refrigerator in Kusina. **Stock** shows available servings shared by the family. Swipe the shelf or use the arrows. In short landscape views, pick a category above the shelves and scroll down. Choose a picture, then **Serve**, **Drink** or **Call nurse**. The small portrait changes the recipient. Each task reserves a serving until it finishes. Stopping it returns the serving. Cooking, harvesting and purchases update the same inventory.

Spend stars at **SABEL STORE**, the family’s neighborhood sari-sari shop, or **7 Evelyn**, the convenience store. They carry 22 and 24 food and drink options respectively. Tap an item, then **Buy 1** for each serving you want. You can also shop from the fridge or through **Edit → Star shop → Food & care**. The fridge pauses the house clock while guided tasks keep running.

Choose among 29 foods and drinks, including plain rice, garlic rice, Java rice, tapsilog, adobo rice, orange juice, buko juice and mango shakes. The shelf shows each item’s price and how it helps. Medicine costs 8 stars and a nurse visit restores up to 40 Health. Sleep restores up to 12 Health for free. Using purchased supplies earns no extra stars.

In **Edit**, tap **Pets** to adopt or rename a puppy or kitten. In Play, the pet follows the selected child. Tap **Pets** in Play to feed, wash or play fetch with them. Use the clock in Edit to set the weather or time. A day now takes eight minutes of active house play. Needs drain at half their previous rate. The lights and pajamas come on at night. Daytime clothes return in the morning.

In **Edit**, tap the **star counter** to open the Star shop. Mix a wall color with a separate pattern across the bedroom, living room and kitchen. Try lilac with daisies, rose with hearts or pandan with gingham. Find fairy lights, flower pots, family photos, an ube sofa, banderitas, toys and the Sunrise outfit under **Toys & decor**. Owned items stay unlocked. There are no real-money purchases.

Tap **Edit** to stop the simulation. Time pauses while help is open, the game is hidden or the browser is closed. There are no penalties. The game reopens in Edit with needs, chores, outfits, positions and furniture saved in the same browser. Older saves keep the yard layout. Any unavailable garment or hairstyle switches to that child’s matching default. The game includes only original cartoon art.

## Color Cars

Open the [game](games/color-cars/index.html), tap Play, and listen for a color. Tap the matching car to earn a star. Tap the color prompt to hear it again. A wrong choice costs one heart. Unlimited mode has no time limit. Timer mode lasts 60 seconds. Each mode saves its best score in the current browser when local storage is available.

Use the grid button on the game's start screen to return to the library.

## Animal Friends

In [Animal Friends](games/animal-friends/index.html), listen for an animal name and tap the matching animal. The first prompt is “dog.” Each of the 12 animals is called once before the set reshuffles. Tap the prompt to repeat it. Muting the game replaces the speaker with a picture clue. Unlimited and 60-second games each start with three hearts and have their own best scores.

## Feed My Friends

[Feed My Friends](games/feed-my-friends/index.html) pairs ten animals with favorite snacks. Choose one of three plates. Learning mode lets children try again and highlights the favorite after a miss. Challenge mode lasts 60 seconds or until three hearts run out. Each mode has its own local high score.

Each animal has a favorite in the game. Animals can eat different things in real life. These pairings are for play, not feeding instructions.

## Balloon Pop

[Balloon Pop](games/balloon-pop/index.html) starts with numbers 1–10 in Learning mode. Pick ABC for uppercase letters A–Z or Mix for both. Listen for the prompt and tap one of three balloons. Tap the prompt to hear it again. Each correct pop earns one star.

Learning mode highlights the right balloon after a miss and allows unlimited tries. Challenge mode ends after 60 seconds or three misses. The browser saves a separate best score for each topic and mode when local storage is available.

## Car Wash

In [Car Wash](games/car-wash/index.html), scrub the mud, rinse away the foam, and blow the droplets dry. Tap, swipe, or hold anywhere on the car. The tool switches automatically. A pointing hand gives a hint after a short pause. Tap the spoken prompt to hear it again.

Every clean car earns a star. A new car rolls in automatically. There are ten models, eight paint colors, and no time limit or penalties. The star count resets when you return to the menu and start again.

## Mining Master

[Mining Master](games/mining-master/index.html) is a portrait-first mining game for all ages. Time the swinging claw, then tap the mine, press the gold button, or use Space. The ring marks the first reachable item. A red ring warns that the weight exceeds your rope rating. A snap drops the item and replaces the rope for free. During a lift, TNT clears the load without awarding coins.

Spend coins on equipment and new zones. Claw strength speeds up heavy loads, rope strength raises the safe weight, and income increases the payout. The claw changes design at every tenth strength level. The shop offers custom paint. Auto Miner operates only during active play. Menus and hidden tabs pause the simulation. There are no purchases with real money.

Travel to earlier unlocked zones is free. The first 50 zones have individual names. Later pages remix them with new colors, increasing weights and payouts. Records shows lifetime totals and optional rebirth from zone 10. Rebirth requires confirmation, resets zone progress and equipment, and adds a permanent 50% income bonus. Saves stay in this browser.

### Extending the mine

The game is self-contained. In the WORLD section of its HTML, each row of `regions` contains the sky, vegetation and soil colors, a hue offset, six comma-separated mineral names and five zone names separated by vertical bars. Append rows to add regions without renumbering the original zones. The map length and page size follow the array. Adjust `ores` for base weights, payouts, sprite radii and artwork indices. Prices and earnings use integer arithmetic to support large balances.

## Run locally

From the repository root, run `python3 -m http.server 8080 --bind 127.0.0.1` and open <http://127.0.0.1:8080/>.

## Add another game

1. Make a folder like `games/shape-match/`. Give it an `index.html`, a 16:9 cover illustration, and any local assets it needs.
2. Put a link back to `../../` on the game's start screen. Use distinct local storage keys for its scores.
3. In the root `index.html`, copy the entire `<li>` inside `<ul class="games">`. Change both paths, the accessible link name, tags, heading, and short instructions. The layout switches to a grid when the second game is added.
4. Check the card, sound, game controls, and return link on a narrow phone and a desktop. Commit the folder and catalog change together.

## Publish

This collection publishes from the root of the `gh-pages` branch. To set up another copy in GitHub, open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**, choose the branch containing the site and **/ (root)**, then save. Future pushes to the selected branch update the library. Keep `.nojekyll` at the repository root.

## Credits

The library uses Fredoka under the [SIL Open Font License](assets/Fredoka-OFL.txt). The game files include font notices for Fredoka and Titan One. The spoken prompts and food names were synthesized with Piper using the en_US-lessac-medium voice.
