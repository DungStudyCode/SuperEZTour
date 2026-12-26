import parser from '@typescript-eslint/parser';
import hooks from 'eslint-plugin-react-hooks';

export default [{
  files: ['apps/{web,admin}/src/**/*.{js,jsx,mjs,ts,tsx}', 'scripts/validation/ui*.mjs'],
  languageOptions: {parser, parserOptions: {ecmaFeatures: {jsx: true}}},
  plugins: {'react-hooks': hooks},
  rules: {
    'react-hooks/exhaustive-deps': 'warn',
    'no-debugger': 'error',
    'no-dupe-keys': 'error',
    'no-unreachable': 'error',
    'no-duplicate-case': 'error',
    'no-unsafe-finally': 'error',
  },
}];
