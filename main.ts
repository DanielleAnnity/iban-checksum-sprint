const fs = require('node:fs')
const input = process.env.MAKEFUN_INPUT_DIR || '/input'
const output = process.env.MAKEFUN_OUTPUT_DIR || '/output'
const name = fs.readdirSync(input)[0]
// One extra byte lets a two-byte load start at the final LF.
const fd = fs.openSync(input + '/' + name, 'r')
const size = fs.fstatSync(fd).size
const src = Buffer.allocUnsafe(size + 1)
for (let pos = 0; pos < size;) {
  const count = fs.readSync(fd, src, pos, size - pos)
  if (!count) throw Error('Unexpected end of input')
  pos += count
}
fs.closeSync(fd)
src[size] = 0
const dst = Buffer.allocUnsafe(size * 11)

// Low to high bytes: residue, multiplier, length and end-of-line advance.
// An illegal pair adds 64 to the length, permanently exceeding the limit.
const pair = new Int32Array(65536).fill(64 << 16)
const val = new Uint8Array(256).fill(36)
val[32] = 0
for (let i = 0; i < 10; i++) val[48+i] = i
for (let i = 0; i < 26; i++) val[65+i] = val[97+i] = 10+i
for (let a = 32; a <= 122; a++) {
  if (val[a] === 36) continue
  const x = a === 32 ? 1 : val[a] < 10 ? 10 : 100
  for (let b = 32; b <= 122; b++) {
    if (val[b] === 36) continue
    const y = b === 32 ? 1 : val[b] < 10 ? 10 : 100
    pair[a*256+b] = ((a !== 32) + (b !== 32)) << 16 |
      (x*y % 97) << 8 | (val[a]*y + val[b]) % 97
  }
}

// A second-byte LF acts like a trailing space. A first-byte LF always
// wins, including for two consecutive LFs, and consumes only one byte.
for (let c = 0; c < 256; c++) {
  pair[c*256+10] = pair[c*256+32] | (2 << 24)
}
pair.fill((1 << 24) | 256, 10*256, 11*256)

function solve(s, out) {
  const bytes = new DataView(s.buffer, s.byteOffset, s.length)
  const result = new DataView(out.buffer, out.byteOffset, out.length)
  let p = 0, q = 0
  while (p < size) {
    // The leading bit reaches bit 24 after four non-space symbols.
    // On short lines LF supplies invalid symbols without consuming it.
    let h = 1
    while (h < (1 << 24)) {
      const ch = s[p]
      p += +(ch !== 10)
      if (ch !== 32) h = (h << 6) | val[ch]
    }
    const a = (h >> 18) & 63, b = (h >> 12) & 63
    const tens = (h >> 6) & 63, units = h & 63
    let r = 0, length = 4, block
    do {
      block = pair[bytes.getUint16(p)]
      p += 2
      length += (block >> 16) & 255
      r = (r * ((block >> 8) & 255) + (block & 255)) % 97
    } while (block < (1 << 24))
    p += (block >> 24) - 2

    const country = (a >= 10) & (a < 36) & (b >= 10) & (b < 36)
    const prefix = a*10000 + b*100 + tens*10 + units
    const valid = country & (tens < 10) & (units < 10) &
      (length >= 15) & (length <= 34) & ((r*27 + prefix) % 97 === 1)

    // Write "CC IN" or "XX IN". For valid lines the common "VALID\n"
    // suffix overlaps the two bytes of "IN".
    result.setUint32(q, country ? ((a+55)<<24 | (b+55)<<16 | 0x2049) : 0x58582049)
    result.setUint8(q+4, 78)
    q += 11 - 2*valid
    result.setUint32(q-6, 0x56414c49)
    result.setUint16(q-2, 0x440a)
  }
  return q
}
const used = solve(src, dst)
fs.writeFileSync(output + '/' + name.slice(0,-3) + '.out', dst.subarray(0, used))
