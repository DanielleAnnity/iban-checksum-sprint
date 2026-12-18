# Bulk IBAN checksum validator

Run with Node 22 as `node main.ts`. The program reads the only LF-terminated
UTF-8 file in /input and writes the matching .out file in /output.

After skipping spaces, the first four symbols are packed into six bits each.
The first two must be ASCII letters for the country code to be reported.
The next two must be digits for the checksum to be accepted.

The body is read two bytes at a time. Each table entry packs a residue,
a decimal multiplier modulo 97, a character count and a line-end marker.
An invalid pair adds 64 to the count so it can never satisfy the length
test. LF in the first position consumes just one byte. LF in the second
position completes the pair as if a space followed the first byte.

The rotated prefix always has six decimal digits after expansion, so its
multiplier is 10^6 mod 97 = 27. No country registry is required.
Runtime is linear in input bytes. The pair table occupies 256 KiB.

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/DanielleAnnity/iban-checksum-sprint/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/DanielleAnnity/iban-checksum-sprint/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
