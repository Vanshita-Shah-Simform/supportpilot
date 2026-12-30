import type { UserConfig } from '@commitlint/types';
import { RuleConfigSeverity } from '@commitlint/types';

const ERROR = RuleConfigSeverity.Error;

const config: UserConfig = {
  extends: ['@commitlint/config-conventional'],
  plugins: [
    {
      rules: {
        // "Task: ..." is parsed as a footer, so check the raw message.
        'task-trailer': ({ raw }) => [
          /^Task: P?\d+(\.\d+)?$/m.test(raw ?? ''),
          'message must contain a "Task: P<n>.<m>" line (e.g. "Task: P1.6")',
        ],
      },
    },
  ],
  rules: {
    'type-enum': [
      ERROR,
      'always',
      [
        'feat',
        'fix',
        'refactor',
        'test',
        'docs',
        'chore',
        'ci',
        'build',
        'perf',
      ],
    ],
    'header-max-length': [ERROR, 'always', 72],
    'subject-full-stop': [ERROR, 'never', '.'],
    'scope-empty': [ERROR, 'never'],
    'task-trailer': [ERROR, 'always'],
  },
};

export default config;
