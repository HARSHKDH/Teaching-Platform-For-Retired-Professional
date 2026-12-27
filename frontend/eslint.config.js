import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
    },
  },
  // These two existing modules intentionally co-locate UI exports and shared helpers.
  // Restrict the Fast Refresh exception to those names only; all other lint rules remain enforced.
  {
    files: ['src/components/Workspace.jsx'],
    rules: { 'react-refresh/only-export-components': ['error', { allowExportNames: ['items', 'errorText', 'run', 'download'] }] },
  },
  {
    files: ['src/context/AuthContext.jsx'],
    rules: { 'react-refresh/only-export-components': ['error', { allowExportNames: ['useAuth'] }] },
  },
])
