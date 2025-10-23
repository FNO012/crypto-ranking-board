const config = {
  preset: 'ts-jest',
  testEnvironment: 'jest-environment-jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    '\\.(css|less|scss|sass)$': '<rootDir>/__mocks__/styleMock.js',
    '^next-auth$': '<rootDir>/__mocks__/next-auth.ts',
    '^next-auth/react$': '<rootDir>/__mocks__/next-auth-react.ts',
  },
  testMatch: [
    '**/__tests__/**/*.{js,jsx,ts,tsx}',
    '**/*.{spec,test}.{js,jsx,ts,tsx}'
  ],
  transform: {
    '^.+\\.(ts|tsx)$': ['ts-jest', {
      tsconfig: {
        jsx: 'react'
      }
    }]
  },
  transformIgnorePatterns: [
    'node_modules/(?!(next-auth)/)',
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  collectCoverageFrom: [
    'crypto-ranking-board.tsx',
    'lib/**/*.{js,jsx,ts,tsx}',
    'hooks/**/*.{js,jsx,ts,tsx}',
    'components/**/*.{js,jsx,ts,tsx}',
    'app/**/*.{js,jsx,ts,tsx}',
    '!**/*.d.ts',
    '!**/node_modules/**',
    '!**/.next/**',
    '!**/coverage/**',
    '!**/jest.config.mjs',
    '!**/jest.setup.js',
    '!**/*.config.{js,ts,mjs}',
    '!**/components/ui/**',
    '!**/components/theme-provider.tsx',
    '!**/components/providers/**',
    '!**/lib/auth.ts',
    '!**/lib/prisma.ts'
  ],
  testPathIgnorePatterns: [
    '/node_modules/',
    '/.next/'
  ]
};

export default config;