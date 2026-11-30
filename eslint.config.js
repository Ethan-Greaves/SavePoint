import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
   globalIgnores(['dist']),
   {
      //global
      files: ['**/*.{ts,tsx}'],
      extends: [js.configs.recommended, tseslint.configs.recommended],
   },
   {
      //client
      files: ['client/**/*.{ts,tsx}'],
      extends: [reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
      languageOptions: { globals: globals.browser },
   },
   {
      //server
      files: ['server/**/*.ts'],
      languageOptions: {
         globals: globals.node,
      },
   },
]);
