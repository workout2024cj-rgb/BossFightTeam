// A tiny pixel font: normal canvas text turns blurry at 480x270.
// Each glyph is five rows, top to bottom.

const GLYPHS = {
  A: '010/101/111/101/101', B: '110/101/110/101/110', C: '011/100/100/100/011',
  D: '110/101/101/101/110', E: '111/100/110/100/111', F: '111/100/110/100/100',
  G: '011/100/101/101/011', H: '101/101/111/101/101', I: '111/010/010/010/111',
  J: '001/001/001/101/010', K: '101/101/110/101/101', L: '100/100/100/100/111',
  M: '10001/11011/10101/10001/10001', N: '1001/1101/1011/1001/1001', O: '010/101/101/101/010',
  P: '110/101/110/100/100', Q: '010/101/101/110/011', R: '110/101/110/101/101',
  S: '011/100/010/001/110', T: '111/010/010/010/010', U: '101/101/101/101/111',
  V: '101/101/101/101/010', W: '10001/10001/10101/11011/10001', X: '101/101/010/101/101',
  Y: '101/101/010/010/010', Z: '111/001/010/100/111',
  0: '111/101/101/101/111', 1: '010/110/010/010/111', 2: '110/001/010/100/111',
  3: '110/001/010/001/110', 4: '101/101/111/001/001', 5: '111/100/110/001/110',
  6: '011/100/111/101/111', 7: '111/001/010/010/010', 8: '111/101/111/101/111',
  9: '111/101/111/001/110',
  '.': '0/0/0/0/1', ',': '00/00/00/01/10', ':': '0/1/0/1/0', '!': '1/1/1/0/1',
  '-': '000/000/111/000/000', '/': '001/001/010/100/100', '%': '101/001/010/100/101',
  "'": '1/1/0/0/0', '?': '110/001/010/000/010', ' ': '00/00/00/00/00',
};

const ROWS = Object.fromEntries(Object.entries(GLYPHS).map(([k, v]) => [k, v.split('/')]));
const glyph = (ch) => ROWS[ch] ?? ROWS['?'];

export function textWidth(text, scale = 1) {
  let width = -1;
  for (const ch of String(text).toUpperCase()) width += glyph(ch)[0].length + 1;
  return width * scale;
}

export function drawText(ctx, text, x, y, color, { scale = 1, align = 'left' } = {}) {
  if (align === 'center') x -= textWidth(text, scale) / 2;
  if (align === 'right') x -= textWidth(text, scale);
  x = Math.round(x);
  ctx.fillStyle = color;
  for (const ch of String(text).toUpperCase()) {
    const rows = glyph(ch);
    rows.forEach((row, ry) => {
      for (let rx = 0; rx < row.length; rx++) {
        if (row[rx] === '1') ctx.fillRect(x + rx * scale, y + ry * scale, scale, scale);
      }
    });
    x += (rows[0].length + 1) * scale;
  }
}
