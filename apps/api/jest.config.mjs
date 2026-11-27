/** @type {import('jest').Config} */
const config = {
  preset: 'ts-jest/presets/default-esm',

  extensionsToTreatAsEsm: ['.ts', '.tsx'],

  testEnvironment: 'node',

  transform: {
    '^.+\\.tsx?$': [
      'ts-jest',
      {
        useESM: true,
        tsconfig: './tsconfig.json',
      },
    ],
  },

  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },

  testMatch: ['**/*.test.ts', '**/*.test.tsx'],
};

export default config;