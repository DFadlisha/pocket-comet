# Pocket Comet
A cozy life-sim game for the browser.

## Run
Open index.html in Chrome, Edge, Firefox or Safari. An internet connection is needed for three.js and the font.
Or serve the folder: python -m http.server 8000, then visit http://localhost:8000

## Install
Serve the folder over localhost or HTTPS, open the game, and use the **Install app** button in the control dock. The browser will install Pocket Comet and create a desktop/home-screen shortcut. On iOS, use Share > Add to Home Screen.

## Controls
WASD, arrows or drag to walk. Space to use. M for the map. Esc to close menus.

## Files
- index.html: page layout
- src/css/style.css: interface styles
- src/js/game.js: world, characters, art, crafting, cooking
- src/js/ui.js: title, sound, dialogue, animation
- src/js/journal.js: tasks, collection, memo
- src/js/quests.js: daily tasks, milestones, ranks, friendship
- src/js/map.js: mini map and guide
- src/js/panels.js: back button
- src/js/story.js: story chapters
- src/js/avatar.js: character creator

Progress is saved in the browser (localStorage).
