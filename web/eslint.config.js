import js from '@eslint/js';
import hooks from 'eslint-plugin-react-hooks';
import ts from 'typescript-eslint';

export default ts.config(
  { ignores: ['dist', 'coverage', 'reports', '.stryker-tmp'] },
  {
    files: ['src/**/*.{ts,tsx}', '*.ts'],
    extends: [js.configs.recommended, ...ts.configs.strictTypeChecked, hooks.configs.flat.recommended],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    rules: {
      complexity: ['error', 9],
      // Lo que devuelve un efecto es su limpieza: en forma corta, una promesa de scrollIntoView tumba la app.
      'no-restricted-syntax': ['error', {
        selector: "CallExpression[callee.name='useEffect'] > ArrowFunctionExpression[expression=true]",
        message: 'El cuerpo de un efecto va entre llaves.',
      }],
      'max-depth': ['error', 2],
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
    },
  },
);
