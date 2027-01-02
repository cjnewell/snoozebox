import type { RuleTester } from 'oxlint/plugins-dev'

type Rule = Parameters<RuleTester['run']>[1]

export const noComments = {
  create: ({ sourceCode, report }) => ({
    Program() {
      for (const comment of sourceCode.getAllComments()) {
        report({
          loc: comment.loc,
          message:
            'Explain this with a name, a type or a test instead of a comment.',
        })
      }
    },
  }),
} satisfies Rule

export default {
  meta: { name: 'local' },
  rules: { 'no-comments': noComments },
}
