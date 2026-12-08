import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)))
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
const externals = Object.keys(pkg.dependencies || {}).flatMap((name) => ['--external', name])

execFileSync(
  'bun',
  [
    'build',
    'server/vercel-handler.ts',
    '--outfile',
    'api/index.js',
    '--target',
    'node',
    '--format',
    'esm',
    ...externals,
  ],
  { stdio: 'inherit', cwd: root },
)
console.log('bundled api/index.js')
