import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { reactive } from 'vue'
import { parse } from 'vue/compiler-sfc'

const file = readFileSync(
  new URL('../src/component/finding/FindingPackageList.vue', import.meta.url),
  'utf8'
)
const { descriptor } = parse(file)
const { default: component } = await import(
  'data:text/javascript;base64,' +
    Buffer.from(descriptor.script.content).toString('base64')
)
const key = JSON.stringify(['', '', '', 'remediation:access_policy'])
function state(loader) {
  const ctx = reactive({
    ...component.data(),
    asset: { project_id: 1 },
    packages: [
      {
        package_key: key,
        work_type: 'access_policy',
        finding_count: 3,
        data_sources: ['aws:access-analyzer', 'aws:cloudsploit'],
      },
    ],
    loadPackages: loader,
  })
  ctx.loadWork = (...args) => component.methods.loadWork.call(ctx, ...args)
  return ctx
}

test('summary does not load JSON details and retains both sources', () => {
  let calls = 0
  const ctx = state(() => {
    calls++
  })
  const groups = component.computed.workGroups.call(ctx)
  assert.equal(calls, 0)
  assert.equal(groups.length, 1)
  assert.deepEqual(groups[0].sources, [
    'aws:access-analyzer',
    'aws:cloudsploit',
  ])
  assert.deepEqual(groups[0].packages, [])
  component.methods.toggleWork.call(ctx, { target: { open: false } }, groups[0])
  assert.equal(calls, 0)
})

test('expanded work loads the selected method and updates Vue reactive state', async () => {
  const calls = []
  const ctx = state(async (...args) => {
    calls.push(args)
    return { packages: [{ package_name: 'example' }], total: 25 }
  })
  const work = { key, needsPackages: true }
  await ctx.loadWork(work)
  assert.equal(calls.length, 1)
  assert.equal(calls[0][2], key)
  assert.equal(ctx.breakdowns[key].packages[0].package_name, 'example')
  assert.equal(ctx.breakdowns[key].loading, false)
  await ctx.loadWork(work, 2)
  assert.equal(calls[1][1], 2)
  component.methods.toggleWork.call(ctx, { target: { open: true } }, work)
  assert.equal(calls.length, 2)
})

test('failed expansion can be retried', async () => {
  let fail = true
  const ctx = state(async () => {
    if (fail) throw new Error('temporary')
    return { packages: [], total: 0 }
  })
  await ctx.loadWork({ key, needsPackages: true })
  assert.equal(ctx.breakdowns[key].error, true)
  fail = false
  await ctx.loadWork({ key, needsPackages: true })
  assert.equal(ctx.breakdowns[key].error, false)
})

test('an older page response cannot replace the selected page', async () => {
  const pending = []
  const ctx = state(() => new Promise((resolve) => pending.push(resolve)))
  const old = ctx.loadWork({ key, needsPackages: true }, 1)
  const next = ctx.loadWork({ key, needsPackages: true }, 2)
  pending[1]({ packages: [{ package_name: 'new' }], total: 30 })
  await next
  pending[0]({ packages: [{ package_name: 'old' }], total: 30 })
  await old
  assert.equal(ctx.breakdowns[key].page, 2)
  assert.equal(ctx.breakdowns[key].packages[0].package_name, 'new')
})

test('configuration methods load only the first detail page without a package scan', async () => {
  const ctx = state(() =>
    assert.fail('package JSON scan must not be requested')
  )
  ctx.loadDetails = async (asset, page, selected) => {
    assert.equal(page, 1)
    assert.equal(selected, key)
    return { items: [{ finding_id: 1 }], total: 3 }
  }
  ctx.load = (...args) => component.methods.load.call(ctx, ...args)
  await ctx.loadWork({ key, count: 3, needsPackages: false })
  assert.equal(ctx.expandedPackages[key], true)
  assert.equal(ctx.entries[key].items[0].finding_id, 1)
})
