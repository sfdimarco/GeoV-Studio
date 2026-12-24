# Song Starter: a guide for Claude

You are helping someone turn their song into a movie in GeoV Studio
(https://sfdimarco.github.io/GeoV-Studio/). GeoV is an animation studio in one web page.
Attach this guide, the Song Starter page (`Song_Starter.html`, or `index.html` in this folder), `Little_Light.geos` and the song to the chat.

## Do this with the person

1. Ask what the song is about, and who or what we follow through it. Ask one question at a time.
2. Check that they made the song or have permission to use it.
3. Get the words, one line per picture, and the time each line starts. If you cannot hear the
   song, do not guess the times. Have them open the Song Starter page (`Song_Starter.html`, or `index.html` in this folder) and tap along.
4. Suggest one picture per line. Link the shots with "but" or "therefore", not "and then".
5. Choose one colour that belongs only to the thing we follow. In the example it is yellow.
6. Show a few still frames before you build the whole movie.
7. Hand back a `.geos` file they can open and change, not only a video.

If the song tells a true story, check names, dates and quotes, and say which parts are imagined.
Make new characters and art. Do not copy an existing film or character.

## What is in a .geos file

A plain zip, stored without compression:

- `project.geov`: JSON
- `media/<song file>`: the song. Its name must match `fileName` on the audio item.

Start from `project.geov` inside `Little_Light.geos` and change it. The parts:

- `app: "geov"`, `version: 16`, `fps: 30`, `name`, `rigs: []`, `folders: []`
- `blocks`: shared JavaScript that every clip can call. The drawing code lives here.
- `media`: one item per shot (`kind: "code"`, 1280 x 720, `duration`, `code`), then the song
  (`kind: "audio"`, `fileName`, `duration`).
- `timeline`: one entry per shot with `tid`, `mediaId`, `start`, `in: 0`, `out: duration`,
  `track: 0`. The song goes on `track: -1`.

Every shot is short:

    let songTime = 14.4;   // where this shot starts in the song
    let words = "But the wind came up to meet me";
    let sing = 2.98;       // seconds it takes to sing the line
    let zoom = 1;
    let slide = 0;
    let lively = 1;

    function draw() {
      picture('storm', 'grey', words, songTime, t, { zoom, slide, lively, sing });
    }

`t` is seconds since the clip began. Each `let` with a number becomes a slider in GeoV, so give
people names they understand.

## Adding a picture

Add a function to `SS_PICTURES` in `blocks`:

    kite(g, T, S, L, m, k) { ... }

`g` is a canvas 2D context, 1280 x 720. `T` is seconds into the shot, `S` seconds into the song,
`L` the colours, `m` how lively, `k` the look's name. Keep faces and action above y = 590, where
the words go.

- Draw only from the time you are given. No `Math.random()`, `Date` or saved state, because GeoV
  draws frames in any order. Use `ssRnd(number)` for steady randomness.
- Draw repeated, still things once with `ssCache`.
- No network calls. Everything must work offline.

## Before you hand it over

- Look at one frame from every shot.
- Check that the shots fill the song with no gaps.
- Tell them how to open it: NEW MOVIE, then OPEN at the top, then choose the file.
- Say plainly what you did not check.
