import test from 'node:test'
import assert from 'node:assert/strict'
import { getStaticDemoJson } from '../src/publicDemoApi.ts'
import { validateMonitoredLots } from '../src/monitoredLots.ts'
import { validateForecast, defaultCampusTarget } from '../src/forecastApi.ts'

test('static site exposes only configured lots, not made-up live counts', () => {
  const lots = validateMonitoredLots(getStaticDemoJson('/api/lots'))
  assert.equal(lots.length, 3)
  assert.deepEqual(lots.map((lot) => lot.total_spaces), [139, 57, 69])
  for (const lot of lots) {
    assert.equal(lot.has_current_data, false)
    assert.equal(lot.available_spaces, null)
    assert.equal(lot.occupied_spaces, null)
    assert.equal(lot.space_ids.length, lot.total_spaces)
  }
})

test('synthetic forecast works without server and passes the established API contract', () => {
  const at = defaultCampusTarget()
  const path = `/api/forecast?at=${encodeURIComponent(at)}&mode=demo`
  const result = validateForecast(getStaticDemoJson(path), 'demo')
  assert.equal(result.source, 'synthetic_demo')
  assert.equal(result.historical_enabled, false)
  assert.deepEqual(result.lots.map((lot) => lot.total_spaces), [139, 57, 69])
  assert.ok(result.lots.every((lot) => lot.status === 'illustrative'))
})

test('static presentation mode does not fabricate verified history or camera observations', () => {
  const at = defaultCampusTarget()
  assert.throws(
    () => getStaticDemoJson(`/api/forecast?at=${encodeURIComponent(at)}&mode=historical`),
    /unavailable/,
  )
  assert.throws(() => getStaticDemoJson('/api/status/camera_1'), /backend/)
  assert.throws(() => getStaticDemoJson('/api/trends/lot1?days=7'), /backend/)
})

test('reject invalid or ambiguous campus target timestamps', () => {
  for (const at of ['not-a-date', '2026-02-30T14:00', '2026-11-01T01:30']) {
    assert.throws(
      () => getStaticDemoJson(`/api/forecast?at=${encodeURIComponent(at)}&mode=demo`),
      /time|date|future|hour/,
    )
  }
})
