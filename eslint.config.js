import process from 'node:process'
import globals from 'globals'
import vuePlugin from 'eslint-plugin-vue'
import vueEslintParser from 'vue-eslint-parser'
import prettierPlugin from 'eslint-plugin-prettier'
import eslintRecommended from '@eslint/js'

export default [
  {
    name: 'app/files-to-lint',
    files: ['**/*.{js,mjs,jsx,vue}']
  },
  {
    name: 'app/files-to-ignore',
    ignores: ['**/dist/**', '**/node_modules/**', 'migrations/', 'seeds/']
  },
  {
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'module',
      globals: {
        ...globals.browser
      },
      parser: vueEslintParser,
      parserOptions: {
        ecmaVersion: 2024,
        sourceType: 'module',
        ecmaFeatures: {
          jsx: true
        }
      }
    },
    linterOptions: {
      reportUnusedDisableDirectives: true
    },
    plugins: {
      vue: vuePlugin,
      prettier: prettierPlugin
    },
    rules: {
      ...eslintRecommended.configs.recommended.rules,
      ...vuePlugin.configs['vue3-recommended'].rules,
      ...prettierPlugin.configs.recommended.rules,
      'eol-last': ['error', 'always'],
      'max-len': [
        'warn',
        {
          code: 120,
          ignoreUrls: true,
          ignoreTemplateLiterals: true,
          ignoreComments: true,
          ignoreRegExpLiterals: true,
          ignoreStrings: false
        }
      ],
      'object-curly-spacing': ['error', 'always'],
      'spaced-comment': [
        'error',
        'always',
        {
          block: {
            markers: ['!'],
            exceptions: ['*'] // Allow JSDoc comments
          },
          line: {
            markers: ['/', '//'],
            exceptions: ['*', '/'] // Allow comments starting with /
          }
        }
      ],
      'newline-per-chained-call': ['error', { ignoreChainWithDepth: 3 }],
      indent: ['error', 2, { SwitchCase: 1 }],
      'vue/html-indent': ['error'],
      'vue/multi-word-component-names': ['error'],
      'prefer-destructuring': ['error'],
      'no-else-return': [
        'error',
        {
          allowElseIf: true
        }
      ],
      'vue/component-name-in-template-casing': [
        'error',
        'PascalCase',
        {
          registeredComponentsOnly: true
        }
      ],
      'no-case-declarations': 'error',
      'no-console': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
      'no-debugger': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
      quotes: ['error', 'single', { avoidEscape: true, allowTemplateLiterals: true }],
      semi: ['error', 'never'],
      curly: 'error',
      // 'vue/html-closing-bracket-newline': [
      //   'error',
      //   {
      //     singleline: 'never',
      //     multiline: 'always'
      //   }
      // ],
      // 'vue/max-attributes-per-line': [
      //   'error',
      //   {
      //     singleline: {
      //       max: 3
      //     },
      //     multiline: {
      //       max: 1
      //     }
      //   }
      // ],
      'vue/first-attribute-linebreak': [
        'error',
        {
          singleline: 'beside',
          multiline: 'below'
        }
      ]
    }
  }
]
