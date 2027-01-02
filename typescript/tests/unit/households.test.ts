import { expect, test, vi } from 'vitest'
import type { StoredRecord } from '../../src/household/records.ts'
import { addHousehold } from '../../src/household/store.ts'
import { startHousehold } from '../../src/households.ts'

vi.mock('../../src/household/store.ts', () => ({
  addHousehold: vi.fn<typeof addHousehold>(),
}))

test('whoever starts a household is its primary, and made its records (H4, H9)', async () => {
  const id = await startHousehold({
    name: ' Robin Example ',
    caretaker_type: 'mother',
    household_name: ' The Examples ',
  })

  const [household, records] = vi.mocked(addHousehold).mock.calls[0]
  const find = (type: string): StoredRecord =>
    records.find(({ record }) => record.type === type)!
  const member = find('member')
  const caretaker = find('caretaker')

  expect(household).toEqual({ id, role: 'primary', member_id: member.id })
  expect(records).toHaveLength(3)
  expect(find('household').record.fields).toEqual({ name: 'The Examples' })
  expect(member.record.fields).toEqual({
    name: 'Robin Example',
    account_id: null,
    public_key: null,
    caretaker_id: caretaker.id,
  })
  expect(caretaker.record.fields).toEqual({
    name: 'Robin Example',
    caretaker_type: 'mother',
    date_of_birth: null,
    gender: null,
  })
  for (const { record } of records) expect(record.created_by).toBe(member.id)
})
