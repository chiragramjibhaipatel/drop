// The stylesheets, in cascade order — tokens first, since site.css reads their
// custom properties.
//
// They used to be four `@import`s at the top of site.css. That cost two serial
// round trips on every page: the browser cannot discover an import until it has
// fetched and parsed the file containing it. Linked side by side they all go out
// at once.
//
// Each URL carries a content hash so `immutable` is safe in production (see
// app/router.ts). Change any sheet and every URL changes, so nothing can be
// served stale after a deploy.

import * as crypto from 'node:crypto'
import * as fs from 'node:fs'
import * as path from 'node:path'

const SHEETS = [
  'styles/tokens/colors.css',
  'styles/tokens/typography.css',
  'styles/tokens/spacing.css',
  'styles/tokens/effects.css',
  'styles/site.css',
]

// Read once, at startup. A stylesheet edit needs a server restart to show up —
// which is why dev serves `no-cache` and ignores the version entirely.
const version = crypto
  .createHash('sha256')
  .update(SHEETS.map((sheet) => fs.readFileSync(path.join(process.cwd(), 'public', sheet))).join(''))
  .digest('hex')
  .slice(0, 8)

export const styleSheets = SHEETS.map((sheet) => `/${sheet}?v=${version}`)
