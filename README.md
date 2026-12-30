# Pocket Comet
A cozy life-sim game for the browser.

## Run
Open index.html in Chrome, Edge, Firefox or Safari. An internet connection is needed for three.js and the font.
Or serve the folder: python -m http.server 8000, then visit http://localhost:8000

## Controls
WASD, arrows or drag to walk. Space to use. M for the map. Esc to close menus.

## Files
- index.html: page layout
- css/style.css: interface styles
- js/game.js: world, characters, art, crafting, cooking
- js/ui.js: title, sound, dialogue, animation
- js/journal.js: tasks, collection, memo
- js/map.js: mini map and guide
- js/panels.js: back button
- js/story.js: story chapters
- js/avatar.js: character creator

Progress is saved in the browser (localStorage).
