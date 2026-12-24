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
    Buffer.from(
      'const FindingTable = {};\n' +
        descriptor.script.content.replace(/^import[^\n]*\n/gm, '')
    ).toString('base64')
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

const assetFile = readFileSync(
  new URL('../src/component/finding/FindingAssetList.vue', import.meta.url),
  'utf8'
)
const assetDescriptor = parse(assetFile).descriptor
const assetSource = assetDescriptor.script.content.replace(
  /^import[^\n]*\n/gm,
  ''
)
const { default: assetComponent } = await import(
  'data:text/javascript;base64,' +
    Buffer.from(
      'const assetTagRisk = () => null, assetRiskColor = () => "grey-lighten-1"; const mergeProps = (...args) => Object.assign({}, ...args); const FindingPackageList = {}, FindingTable = {}, BottomSnackBar = {}, VDataTableServer = {};\n' +
        assetSource
    ).toString('base64')
)

test('asset expansion loads SCC groups and direct findings separately', () => {
  const cases = [
    { sources: ['aws:cloudsploit'], groups: 0, findings: 1 },
    { sources: ['google:scc'], groups: 1, findings: 0 },
    { sources: ['google:scc', 'google:asset'], groups: 1, findings: 1 },
  ]
  for (const c of cases) {
    let groups = 0,
      findings = 0
    const ctx = {
      assets: [{ rowKey: 'asset', data_sources: c.sources }],
      details: {},
      directDetails: {},
      hasSCC: assetComponent.methods.hasSCC,
      hasDirectFindings: assetComponent.methods.hasDirectFindings,
      loadDetail: () => groups++,
      loadFindings: () => findings++,
    }
    assetComponent.methods.expand.call(ctx, ['asset'])
    assert.equal(groups, c.groups)
    assert.equal(findings, c.findings)
  }
})

test('direct findings load one page without requesting classifications', async () => {
  const ctx = reactive({
    ...assetComponent.data(),
    loadDetails: async (asset, page, selected) => {
      assert.equal(page, 2)
      assert.equal(selected, null)
      return { items: [{ finding_id: 21 }], total: 25 }
    },
    loadPackages: () => assert.fail('no classifications'),
  })
  await assetComponent.methods.loadFindings.call(ctx, { rowKey: 'asset' }, 2)
  assert.equal(ctx.directDetails.asset.items[0].finding_id, 21)
  assert.equal(ctx.directDetails.asset.page, 2)
  assert.equal(ctx.directDetails.asset.total, 25)
  assert.equal(ctx.directDetails.asset.loading, false)
})

test('older direct finding responses cannot overwrite a newer page', async () => {
  const pending = []
  const ctx = reactive({
    ...assetComponent.data(),
    loadDetails: () => new Promise((resolve) => pending.push(resolve)),
  })
  const asset = { rowKey: 'asset' }
  const first = assetComponent.methods.loadFindings.call(ctx, asset, 1)
  const second = assetComponent.methods.loadFindings.call(ctx, asset, 2)
  pending[1]({ items: [{ finding_id: 21 }], total: 25 })
  await second
  pending[0]({ items: [{ finding_id: 1 }], total: 25 })
  await first
  assert.equal(ctx.directDetails.asset.items[0].finding_id, 21)
})

const viewSource = readFileSync(
  new URL('../src/view/finding/Finding.vue', import.meta.url),
  'utf8'
)
const pageMethod = viewSource
  .slice(
    viewSource.indexOf('    async loadAssetPage('),
    viewSource.indexOf('    async loadList(')
  )
  .trim()
  .replace(/,$/, '')
  .replace('async loadAssetPage', 'async function')
const loadAssetPage = new Function('return (' + pageMethod + ')')()

test('asset source subsets preserve filters for project and organization views', async () => {
  for (const org of [false, true]) {
    for (const sources of [
      ['google:scc'],
      ['aws:cloudsploit', 'google:asset'],
    ]) {
      let query
      const ctx = {
        isOrganizationMode: org,
        getSearchCondition: () =>
          'from_score=0.8&to_score=1&tag=production&status=1',
        getCurrentOrganizationID: () => 1009,
        listFindingForOrganization: async (id, value) => {
          assert.equal(id, 1009)
          query = value
          return {}
        },
        listFinding: async (value) => {
          query = value
          return {}
        },
      }
      await loadAssetPage.call(
        ctx,
        { page: 2, itemsPerPage: 20 },
        { asset_type: 'S3Bucket', asset_key: 'asset', project_id: 1001 },
        false,
        null,
        sources
      )
      const params = new URLSearchParams(query.slice(1))
      assert.equal(params.get('data_source'), sources.join(','))
      assert.equal(params.get('offset'), '20')
      assert.equal(params.get('limit'), '20')
      assert.equal(params.get('asset_project_id'), '1001')
      assert.equal(params.get('from_score'), '0.8')
      assert.equal(params.get('tag'), 'production')
    }
  }
})

test('source subsets never broaden an existing datasource search', async () => {
  const ctx = {
    getSearchCondition: () => 'data_source=google:scc',
    listFinding: () => assert.fail('empty source intersection must not query'),
  }
  const out = await loadAssetPage.call(
    ctx,
    { page: 1, itemsPerPage: 20 },
    {},
    false,
    null,
    ['google:asset']
  )
  assert.equal(out.total, 0)
})

test('cloud prefix filters retain only matching concrete asset sources', async () => {
  const cases = [
    { selected: 'google:', requested: ['google:scc'], expected: ['google:scc'] },
    { selected: 'google:', requested: ['google:asset', 'google:cloudsploit', 'aws:cloudsploit'], expected: ['google:asset', 'google:cloudsploit'] },
    { selected: 'aws:', requested: ['aws:admin-checker', 'google:cloudsploit'], expected: ['aws:admin-checker'] },
    { selected: 'google:,aws:guard-duty', requested: ['google:scc', 'aws:guard-duty', 'aws:cloudsploit'], expected: ['google:scc', 'aws:guard-duty'] },
    { selected: 'google:scc', requested: ['google:cloudsploit'], expected: [] },
    { selected: 'aws:', requested: ['google:scc'], expected: [] },
  ]
  for (const org of [false, true]) for (const c of cases) {
    let query
    const ctx = {
      isOrganizationMode: org,
      getSearchCondition: () => 'data_source=' + encodeURIComponent(c.selected) + '&from_score=0.5&tag=production&status=1',
      getCurrentOrganizationID: () => 1009,
      listFindingForOrganization: async (_, value) => { query = value; return {} },
      listFinding: async value => { query = value; return {} },
    }
    const out = await loadAssetPage.call(ctx, { page: 1, itemsPerPage: 20 }, {asset_type:'Resource',asset_key:'key',project_id:1001}, false, null, c.requested)
    if (!c.expected.length) {
      assert.equal(query, undefined)
      assert.equal(out.total, 0)
    } else {
      const params = new URLSearchParams(query.slice(1))
      assert.equal(params.get('data_source'), c.expected.join(','), JSON.stringify(c))
      assert.equal(params.get('from_score'), '0.5')
      assert.equal(params.get('tag'), 'production')
      assert.equal(params.get('status'), '1')
      assert.equal(params.get('asset_key'), 'key')
    }
  }
})
