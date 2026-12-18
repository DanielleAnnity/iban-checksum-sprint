# Bulk IBAN checksum validator

Run with Node 22 as `node main.ts`. The program reads the only LF-terminated
UTF-8 file in /input and writes the matching .out file in /output.

Spaces are ignored. The first two ASCII letters determine the country code,
and the next two bytes must be digits. A table combines two body bytes at
a time. Each entry stores the number of non-space characters, the decimal
place multiplier modulo 97 and the value modulo 97. A zero entry signals
an invalid byte or a line boundary. A trailing single byte uses the same
table padded with a space.

The rotated prefix always has six decimal digits after expansion, so its
multiplier is 10^6 mod 97 = 27. No country registry is required.
Runtime is linear in input bytes. The pair table occupies 256 KiB.

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/DanielleAnnity/iban-checksum-sprint/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/DanielleAnnity/iban-checksum-sprint/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
