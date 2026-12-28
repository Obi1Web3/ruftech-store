const globals = require('globals');
module.exports = [
  { ignores: ['node_modules/**','storage/**'] },
  { files: ['src/**/*.js','scripts/**/*.js','tests/**/*.js'], languageOptions: { ecmaVersion: 2022, sourceType: 'commonjs', globals: { ...globals.node, ...globals.browser } }, rules: { 'no-undef': 'error', 'no-unused-vars': ['error',{argsIgnorePattern:'^_',varsIgnorePattern:'^_'}], 'eqeqeq': ['error','always'], 'no-constant-condition': 'error' } }
];
