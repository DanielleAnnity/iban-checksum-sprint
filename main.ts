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
    let a, b, c, d
    do a = s[p++]; while (a === 32)
    b = c = d = 10
    if (a !== 10) do b = s[p++]; while (b === 32)
    if (b !== 10) do c = s[p++]; while (c === 32)
    if (c !== 10) do d = s[p++]; while (d === 32)
    a = val[a]
    b = val[b]
    let ok = false
    if (a < 10 || b < 10) {
      a = b = 33 // XX
    } else if ((c-48 >>> 0) < 10 && (d-48 >>> 0) < 10) {
      let r = 0, n = 4
      for (;;) {
        const u = s[p], v = s[p+1]
        const k = pair[u*256+v]
        if (!k) {
          // A final unpaired character is equivalent to a space-padded pair.
          if (u !== 10) {
            if (v !== 10 || val[u] < 0) break
            const t = pair[u*256+32]
            r = r * (t >> 8 & 255) + (t & 255)
            n += t >> 16
            p++
          }
          // The prefix expands to exactly six decimal digits.
          ok = n >= 15 && n <= 34 &&
            (r * 27 + a*10000 + b*100 + c*10 + d - 528) % 97 === 1
          break
        }
        n += k >> 16
        r = (r * (k >> 8 & 255) + (k & 255)) % 97
        p += 2
      }
    }
    if (d !== 10) {
      while (s[p] !== 10) p++
      p++
    }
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
