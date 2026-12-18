const fs = require('node:fs')
const input = process.env.MAKEFUN_INPUT_DIR || '/input'
const output = process.env.MAKEFUN_OUTPUT_DIR || '/output'
const name = fs.readdirSync(input)[0]
const src = fs.readFileSync(input + '/' + name)
const dst = Buffer.allocUnsafe(src.length * 11)

// A pair appends zero to four decimal digits. Pack its residue,
// multiplier modulo 97 and non-space count into separate bytes.
const pair = new Int32Array(65536)
const val = new Int32Array(256).fill(-1)
val[32] = 0
for (let i = 0; i < 10; i++) val[48+i] = i
for (let i = 0; i < 26; i++) val[65+i] = val[97+i] = 10+i
for (let a = 32; a <= 122; a++) {
  if (val[a] < 0) continue
  for (let b = 32; b <= 122; b++) {
    if (val[b] < 0) continue
    const x = a === 32 ? 1 : val[a] < 10 ? 10 : 100
    const y = b === 32 ? 1 : val[b] < 10 ? 10 : 100
    pair[a*256+b] = ((a !== 32) + (b !== 32)) << 16 |
      (x*y % 97) << 8 | (val[a]*y + val[b]) % 97
  }
}

function solve(s, out) {
  let p = 0, q = 0
  while (p < s.length) {
    // Leave LF unconsumed even on a short prefix. The common layout
    // has no spaces between the four prefix characters.
    while (s[p] === 32) p++
    let a = val[s[p]]
    if (s[p] !== 10) p++
    while (s[p] === 32) p++
    let b = val[s[p]]
    let ok = false
    if (a < 10 || b < 10) {
      a = b = 33 // XX
    } else {
      p++
      while (s[p] === 32) p++
      const tens = (s[p] - 48) >>> 0
      if (tens < 10) {
        p++
        while (s[p] === 32) p++
        const units = (s[p] - 48) >>> 0
        if (units < 10) {
          p++
          let length = 4
          let residue = 0
          let block
          while ((block = pair[(s[p] << 8) | s[p+1]]) !== 0) {
            length += block >>> 16
            residue = (residue * ((block >>> 8) & 255) + (block & 255)) % 97
            p += 2
          }
          // Treat an odd trailing byte as a pair padded with one space.
          if (s[p] !== 10 && s[p+1] === 10) {
            const tail = pair[(s[p] << 8) | 32]
            if (tail) {
              length += tail >>> 16
              residue = residue * ((tail >>> 8) & 255) + (tail & 255)
              p++
            }
          }
          if (s[p] === 10 && length >= 15 && length <= 34) {
            const prefix = a * 10000 + b * 100 + tens * 10 + units
            ok = (residue * 27 + prefix) % 97 === 1
          }
        }
      }
    }
    while (p < s.length && s[p] !== 10) p++
    p++
    out[q++] = a+55
    out[q++] = b+55
    out[q++] = 32
    if (!ok) {
      out[q++] = 73
      out[q++] = 78
    }
    out[q++] = 86
    out[q++] = 65
    out[q++] = 76
    out[q++] = 73
    out[q++] = 68
    out[q++] = 10
  }
  return out.subarray(0,q)
}
fs.writeFileSync(output + '/' + name.slice(0,-3) + '.out', solve(src,dst))
