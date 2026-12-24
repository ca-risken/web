import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
const source = await readFile(
  new URL('../src/lib/assetRiskTags.js', import.meta.url),
  'utf8'
)
const { assetTagRisk, assetRiskColor } = await import(
  `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`
)
for (const c of [
  {
    name: 'missing is unknown',
    asset: {},
    signal: 'internet_facing',
    expected: null,
  },
  {
    name: 'public tag',
    risks: [{ kind: 'internet', detail: 'public-facing' }],
    signal: 'internet_facing',
    expected: { value: 'yes', label: 'internet', tag: 'public-facing' },
  },
  {
    name: 'public PoC',
    risks: [{ kind: 'exploit', detail: 'PUBLIC_POC' }],
    signal: 'exploitation',
    expected: { value: 'public_poc', label: 'exploit', tag: 'public-poc' },
  },
  {
    name: 'KEV takes precedence',
    risks: [
      { kind: 'exploit', detail: 'PUBLIC_POC' },
      { kind: 'exploit', detail: 'KEV' },
    ],
    signal: 'exploitation',
    expected: { value: 'active', label: 'kev', tag: 'kev' },
  },
  {
    name: 'automatable tag',
    risks: [{ kind: 'automatable', detail: 'automatable' }],
    signal: 'automatable',
    expected: { value: 'yes', label: 'automatable', tag: 'automatable' },
  },
  {
    name: 'PoC is not automation evidence',
    risks: [{ kind: 'exploit', detail: 'PUBLIC_POC' }],
    signal: 'automatable',
    expected: null,
  },
  {
    name: 'environment prod',
    risks: [{ kind: 'environment', detail: 'prod' }],
    signal: 'environment',
    expected: {
      value: 'prod',
      label: 'environment_prod',
      tag: 'environment:prod',
    },
  },
  {
    name: 'environment stg',
    risks: [{ kind: 'environment', detail: 'stg' }],
    signal: 'environment',
    expected: {
      value: 'stg',
      label: 'environment_stg',
      tag: 'environment:stg',
    },
  },
  {
    name: 'environment dev',
    risks: [{ kind: 'environment', detail: 'dev' }],
    signal: 'environment',
    expected: {
      value: 'dev',
      label: 'environment_dev',
      tag: 'environment:dev',
    },
  },
  {
    name: 'environment test',
    risks: [{ kind: 'environment', detail: 'test' }],
    signal: 'environment',
    expected: {
      value: 'test',
      label: 'environment_test',
      tag: 'environment:test',
    },
  },
  {
    name: 'unrelated signal',
    risks: [{ kind: 'exploit', detail: 'KEV' }],
    signal: 'environment',
    expected: null,
  },
  {
    name: 'JSON evidence does not count as saved tag',
    risks: [{ kind: 'internet', detail: 'PUBLIC_BUCKET_ACL' }],
    signal: 'internet_facing',
    expected: null,
  },
]) {
  test(c.name, () =>
    assert.deepEqual(
      assetTagRisk(c.asset || { risk_information: c.risks }, c.signal),
      c.expected
    )
  )
}

for (const [value, color] of [
  ['active', 'red-darken-2'],
  ['public_poc', 'amber-darken-2'],
  ['prod', 'red-darken-2'],
  ['stg', 'amber-darken-2'],
  ['dev', 'blue-darken-2'],
  ['test', 'blue-darken-2'],
  [undefined, 'grey-lighten-1'],
]) {
  test('color ' + value, () => assert.equal(assetRiskColor(value), color))
}
