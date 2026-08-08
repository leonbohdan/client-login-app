import vuetify from 'eslint-config-vuetify'

export default vuetify(
  {
    ts: true,
    stylistic: false,
    perfectionist: false,
  },
  {
    rules: {
      'antfu/top-level-function': 'off',
      'vue/attributes-order': 'off',
      'vue/padding-line-between-tags': 'off',
      'vue/first-attribute-linebreak': 'off',
      'vue/script-indent': 'off',
      'vue/html-indent': 'off',
      'vue/html-self-closing': 'off',
      'vue/html-closing-bracket-newline': 'off',
      'vue/max-attributes-per-line': 'off',
      'vue/singleline-html-element-content-newline': 'off',
      'vue/multiline-html-element-content-newline': 'off',
    },
  },
)
