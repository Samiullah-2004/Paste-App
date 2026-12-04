import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

// GHSA-ghv9-86vm-4v8m: cross-spawn must not resolve to a version older than 7.1.0.
const FIXED_VERSION = [7, 1, 0]

function parseVersion(version) {
  const match = /^(\d+)\.(\d+)\.(\d+)/.exec(String(version))
  return match ? match.slice(1).map(Number) : null
}

function compareVersions(a, b) {
  for (let i = 0; i < b.length; i += 1) {
    if (a[i] !== b[i]) return a[i] - b[i]
  }
  return 0
}

test('resolved cross-spawn version is at or above the fixed release', () => {
  const lockfile = JSON.parse(
    readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'),
  )

  const entry = lockfile.packages?.['node_modules/cross-spawn']
  assert.ok(entry, 'cross-spawn should be present in the lockfile')

  const version = parseVersion(entry.version)
  assert.ok(version, `cross-spawn version is not valid semver: ${entry.version}`)
  assert.ok(
    compareVersions(version, FIXED_VERSION) >= 0,
    `cross-spawn resolves to ${entry.version}, expected >= ${FIXED_VERSION.join('.')}`,
  )
})
