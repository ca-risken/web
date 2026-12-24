import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { parse } from 'vue/compiler-sfc'

const { descriptor } = parse(
  readFileSync(
    new URL('../src/component/dialog/finding/Detail.vue', import.meta.url),
    'utf8'
  )
)
const source = descriptor.script.content
const componentOptions = new Function(
  source
    .slice(
      source.indexOf('  data()'),
      source.indexOf('    formatRemediationDate(')
    )
    .replace('  data()', 'return { data()') + '  }, }'
)()

function createDialog(listRemediationProposals, generateRemediationProposal) {
  const dialog = {
    ...componentOptions.data(),
    remediationProjectId: 1001,
    findingModel: { finding_id: 1164 },
    listRemediationProposals,
    generateRemediationProposal,
    $t: (key) => key,
  }
  for (const [name, method] of Object.entries(componentOptions.methods)) {
    dialog[name] = method.bind(dialog)
  }
  return dialog
}

test('opening an existing proposal shows history without generating', async () => {
  const proposals = [
    { remediation_proposal_id: 19, status: 'SUCCEEDED', created_at: 10 },
    { remediation_proposal_id: 20, status: 'PENDING', created_at: 10 },
  ]
  const dialog = createDialog(
    async (...args) => {
      assert.deepEqual(args, [1001, 1164])
      return [...proposals]
    },
    () => assert.fail('opening existing history must not generate a proposal')
  )

  await dialog.openRemediation()

  assert.equal(dialog.remediationDialog, true)
  assert.deepEqual(dialog.remediationProposals, [...proposals].reverse())
  assert.equal(dialog.remediationProposalId, 20)
  dialog.selectRemediationProposal(19)
  assert.equal(
    componentOptions.computed.remediationProposal.call(dialog).status,
    'SUCCEEDED'
  )
})

test('empty history generates once even if the action is clicked twice', async () => {
  let generationCount = 0
  const dialog = createDialog(
    async () => [],
    async (...args) => {
      assert.deepEqual(args, [1001, 1164])
      generationCount++
      return { remediation_proposal_id: 21 }
    }
  )

  await Promise.all([dialog.openRemediation(), dialog.openRemediation()])

  assert.equal(generationCount, 1)
  assert.equal(dialog.remediationProposalId, 21)
  assert.equal(dialog.remediationProposals[0].status, 'PENDING')
})

test('a failed history request does not generate a proposal', async () => {
  const dialog = createDialog(
    async () => {
      throw new Error()
    },
    () => assert.fail('history lookup failure must not generate a proposal')
  )

  await dialog.openRemediation()

  assert.equal(dialog.remediationError, 'findingRemediation.loadFailed')
  assert.equal(dialog.remediationRequest, '')
})

test('polling updates the selected pending proposal when generation completes', async () => {
  const dialog = createDialog(async () => [
    { remediation_proposal_id: 20, status: 'PENDING' },
  ])
  const completed = { remediation_proposal_id: 20, status: 'SUCCEEDED' }
  dialog.getRemediationProposal = async (...args) => {
    assert.deepEqual(args, [1001, 20])
    return completed
  }
  await dialog.openRemediation()

  await componentOptions.watch.remediationPendingId.call(
    dialog,
    20,
    null,
    () => {}
  )

  assert.deepEqual(dialog.remediationProposals, [completed])
})

test('pending proposals switch to the slow message after one minute and still receive results', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 100000 })
  const pending = {
    remediation_proposal_id: 20,
    status: 'PENDING',
    created_at: 100,
  }
  const dialog = createDialog(async () => [pending])
  dialog.remediationProposal = pending
  let finishPoll
  dialog.getRemediationProposal = () =>
    new Promise((resolve) => {
      finishPoll = resolve
    })
  await dialog.openRemediation()

  const poll = componentOptions.watch.remediationPendingId.call(
    dialog,
    20,
    null,
    () => {}
  )
  t.mock.timers.tick(59999)
  assert.equal(dialog.remediationSlow, false)
  t.mock.timers.tick(1)
  assert.equal(dialog.remediationSlow, true)

  const completed = { ...pending, status: 'SUCCEEDED' }
  finishPoll(completed)
  await poll
  assert.deepEqual(dialog.remediationProposals, [completed])
})
