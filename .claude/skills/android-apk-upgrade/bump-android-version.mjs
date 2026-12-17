#!/usr/bin/env node
// Bumps the app version in package.json, package-lock.json and android/app/build.gradle.
// Run from the project root: node .claude/skills/android-apk-upgrade/bump-android-version.mjs <patch|minor|major|x.y.z>
import { readFileSync, writeFileSync } from 'node:fs'

const GRADLE_PATH = 'android/app/build.gradle'
const kind = process.argv[2]

if (!kind) {
  console.error('Usage: bump-android-version.mjs <patch|minor|major|x.y.z>')
  process.exit(1)
}

const fail = (message) => {
  console.error(message)
  process.exit(1)
}

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'))
const writeJson = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2) + '\n')

const parse = (version) => version.split('.').map(Number)

const pkg = readJson('package.json')
const current = pkg.version
const [major, minor, patch] = parse(current)

let next
if (kind === 'major') next = `${major + 1}.0.0`
else if (kind === 'minor') next = `${major}.${minor + 1}.0`
else if (kind === 'patch') next = `${major}.${minor}.${patch + 1}`
else if (/^\d+\.\d+\.\d+$/.test(kind)) next = kind
else fail(`Unknown bump "${kind}": use patch, minor, major or an x.y.z version`)

const [nextMajor, nextMinor, nextPatch] = parse(next)
const isNewer = nextMajor !== major ? nextMajor > major : nextMinor !== minor ? nextMinor > minor : nextPatch > patch
if (!isNewer) fail(`New version ${next} is not higher than current ${current}`)

let gradle = readFileSync(GRADLE_PATH, 'utf8')
const codeMatch = gradle.match(/versionCode\s+(\d+)/)
const nameMatch = gradle.match(/versionName\s+"[^"]*"/)
if (!codeMatch || !nameMatch) fail(`versionCode/versionName not found in ${GRADLE_PATH}`)

const oldCode = Number(codeMatch[1])
const newCode = oldCode + 1
gradle = gradle.replace(codeMatch[0], `versionCode ${newCode}`).replace(nameMatch[0], `versionName "${next}"`)

// Write everything only after all edits are computed, so a failure leaves no half-bumped files.
pkg.version = next
writeJson('package.json', pkg)

try {
  const lock = readJson('package-lock.json')
  lock.version = next
  if (lock.packages?.['']) lock.packages[''].version = next
  writeJson('package-lock.json', lock)
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}

writeFileSync(GRADLE_PATH, gradle)

console.log(`version: ${current} -> ${next}`)
console.log(`versionCode: ${oldCode} -> ${newCode}`)
console.log(`versionName: ${next}`)
