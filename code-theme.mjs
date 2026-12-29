/**
 * Code colors: black, white and grays, like the rest of the site. Keywords are bold, names are bright,
 * text in quotes and comments step back. `components.css` (`.syn-*`) repeats these for inline code.
 */
const theme = (name, type, { text, strong, soft, quiet }) => ({
  name,
  type,
  colors: { 'editor.background': type === 'dark' ? '#0a0a0a' : '#ffffff', 'editor.foreground': text },
  tokenColors: [
    { settings: { foreground: text } },
    { scope: ['string', 'constant.other.symbol', 'markup.inline.raw'], settings: { foreground: soft } },
    { scope: ['punctuation', 'keyword.operator'], settings: { foreground: soft } },
    {
      scope: ['entity.name', 'support.type', 'support.class', 'support.function', 'constant', 'variable.language'],
      settings: { foreground: strong },
    },
    {
      scope: ['keyword', 'storage', 'meta.preprocessor', 'entity.name.section', 'entity.name.tag', 'markup.heading'],
      settings: { foreground: strong, fontStyle: 'bold' },
    },
    { scope: ['keyword.operator'], settings: { foreground: soft, fontStyle: '' } },
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: quiet } },
  ],
});

export const monoDark = theme('mono-dark', 'dark', { text: '#d4d4d4', strong: '#ffffff', soft: '#a3a3a3', quiet: '#7d7d7d' });
export const monoLight = theme('mono-light', 'light', { text: '#333333', strong: '#000000', soft: '#5c5c5c', quiet: '#737373' });
