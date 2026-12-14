const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { test } = require('node:test')

const source = fs.readFileSync(
  path.join(__dirname, '../src/view/alert/Condition.vue'),
  'utf8'
)
const script = source.match(/<script>([\s\S]*?)<\/script>/)[1]
const context = {
  component: null,
  mixin: {},
  alert: {},
  BottomSnackBar: {},
  VDataTable: {},
}
vm.runInNewContext(
  script.replace(/^import .*$/gm, '').replace('export default', 'component ='),
  context
)
const component = context.component
const day = 24 * 60 * 60
const notifiedAt = Date.UTC(2026, 0, 1) / 1000

function createState(relations = []) {
  const state = Object.assign(
    component.data.call(component.methods),
    component.methods,
    {
      $t: (_key, params) => `${params.seconds} seconds`,
      getCurrentProjectID: () => 1,
      listAlertNotification: async () => [
        { notification_id: 2001 },
        { notification_id: 2002 },
      ],
      listAlertConditionNotification: async () => relations,
    }
  )
  state.dataModel.alert_condition_id = 1001
  for (const [name, getter] of Object.entries(component.computed)) {
    Object.defineProperty(state, name, { get: () => getter.call(state) })
  }
  return state
}

for (const [name, seconds, title] of [
  ['omitted zero', undefined, 'None'],
  ['explicit zero', 0, 'None'],
  ['one second', 1, '1 seconds'],
  ['thirty minutes', 1800, '30 minutes'],
  ['custom duration', 2700, '2700 seconds'],
  ['thirty days', 30 * day, '30 days'],
  ['one year', 365 * day, '1 year'],
]) {
  test(`display the actual suppression duration: ${name}`, async () => {
    const state = createState([
      { notification_id: 2001, cache_second: seconds, notified_at: notifiedAt },
    ])
    await state.listNotification()
    assert.equal(state.dataModel.noti_cache, seconds ?? 0)
    const selected = state.notificationCacheOptions.find(
      (option) => option.value === state.dataModel.noti_cache
    )
    assert.equal(selected.title, title)
    assert.ok(
      state.form.noti_cache.validator.every(
        (validate) => validate(state.dataModel.noti_cache) === true
      )
    )
  })
}

test('use thirty days only when no notification relation exists', async () => {
  const state = createState()
  delete state.dataModel.noti_cache
  await state.listNotification()
  assert.equal(state.dataModel.noti_cache, 30 * day)
  assert.equal(state.nextNotificationTime, 0)
})

for (const cacheSecond of [0, 7 * day, 90 * day]) {
  test(`keep the last notification as the origin when changing to ${cacheSecond} seconds`, async () => {
    let savedRelation = {
      notification_id: 2001,
      cache_second: 30 * day,
      notified_at: notifiedAt,
    }
    const state = createState()
    state.listAlertConditionNotification = async () => [savedRelation]
    await state.listNotification()
    state.dataModel.noti_cache = cacheSecond
    assert.equal(state.nextNotificationTime, notifiedAt + cacheSecond)

    const calls = []
    state.$axios = {
      post: async (url, payload) => {
        calls.push({ url, payload })
        if (payload.alert_cond_notification) {
          savedRelation = { ...payload.alert_cond_notification }
        }
      },
    }
    await state.putNotification()
    assert.equal(savedRelation.notified_at, notifiedAt)
    assert.equal(savedRelation.cache_second, cacheSecond)
    assert.ok(
      calls.some((call) => call.url.includes('delete-condition_notification'))
    )
    await state.listNotification()
    assert.equal(state.nextNotificationTime, notifiedAt + cacheSecond)
  })
}

test('preserve the latest origin for each existing target and initialize a new target', async () => {
  const state = createState([
    { notification_id: 2001, cache_second: 30 * day, notified_at: notifiedAt },
    { notification_id: 2002, cache_second: 30 * day, notified_at: notifiedAt },
  ])
  await state.listNotification()
  state.notiTable.items.push({ notification_id: 2003 })
  state.notiTable.selected.push({ notification_id: 2003 })
  state.dataModel.noti_cache = 7 * day
  state.listAlertConditionNotification = async () => [
    { notification_id: 2001, notified_at: notifiedAt + 60 },
    { notification_id: 2002, notified_at: notifiedAt + 120 },
  ]
  const saved = []
  state.$axios = {
    post: async (_url, payload) => saved.push(payload.alert_cond_notification),
  }
  await state.putNotification()
  assert.deepEqual(
    saved.map((relation) => [
      relation.notification_id,
      relation.notified_at,
      relation.cache_second,
    ]),
    [
      [2001, notifiedAt + 60, 7 * day],
      [2002, notifiedAt + 120, 7 * day],
      [2003, 0, 7 * day],
    ]
  )
})

test('wait for all notification settings to finish saving', async () => {
  const state = createState()
  state.notiTable.items = [{ notification_id: 2001 }]
  state.notiTable.selected = state.notiTable.items
  let releaseSave
  let saveStarted
  const started = new Promise((resolve) => {
    saveStarted = resolve
  })
  state.$axios = {
    post: () => {
      saveStarted()
      return new Promise((resolve) => {
        releaseSave = resolve
      })
    },
  }
  let finished = false
  const saving = state.putNotification().then(() => {
    finished = true
  })
  await started
  await Promise.resolve()
  assert.equal(finished, false)
  releaseSave()
  await saving
  assert.equal(finished, true)
})

test('report a notification save failure to the caller', async () => {
  const state = createState()
  state.notiTable.items = [{ notification_id: 2001 }]
  state.notiTable.selected = state.notiTable.items
  const error = { response: { data: 'save failed' } }
  let reported
  state.finishError = (message) => {
    reported = message
  }
  state.$axios = {
    post: async () => {
      throw error
    },
  }
  await assert.rejects(state.putNotification(), (actual) => actual === error)
  assert.equal(reported, 'save failed')
})
