import { RuleTester } from 'oxlint/plugins-dev'
import { describe, test } from 'vitest'
import { noComments } from '../../no-comments.ts'

RuleTester.describe = describe
RuleTester.it = test

const errors = 1

new RuleTester().run('no-comments', noComments, {
  valid: ['const address = "https://example.com"'],
  invalid: [
    { code: '// Adds one', errors },
    { code: 'const one = 1 // the first', errors },
    { code: '/** Adds one. */\nfunction addOne() {}', errors },
    { code: '// oxlint-disable-next-line no-debugger\ndebugger', errors },
  ],
})
