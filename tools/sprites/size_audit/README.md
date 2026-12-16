# Sprite size audit
Run from a scratch dir (paths inside are absolute, edit if the repo moves):
1. `node dump.mjs`   resolves every fighter's sheet table (sheets.js) to tables.json
2. `python3 -I measure.py`  per-frame opaque size in WORLD px using the game's draw formula
3. `python3 -I analyze.py`  idle size per fighter + rows that drift from idle
4. `python3 -I render.py "<Fighter>" out.png row1 row2 ...`  world-scale sheet, red line = idle height
Idle heights should sit at ~100-106 world px (Sam ~112, Halvorsen ~122 by design).
Fix drift with a row `scale` in sheets.js, then re-run and look at the sheet.
