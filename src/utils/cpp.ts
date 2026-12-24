/**
 * Colors for C++ that never goes through Shiki: `inline code` in the text and tables, node signatures
 * and changelog lines. Same palette as the code windows. Imported by `astro.config.mjs` too, so it has
 * no dependencies and only types that Node can strip.
 */
export interface CodeToken {
  text: string;
  /** Class of `components.css`; plain text has none */
  className?: string;
}

const RULES: Array<[className: string, source: string]> = [
  ['syn-string', String.raw`"(?:\\.|[^"\\])*"`],
  ['syn-comment', String.raw`\/\/.*`],
  [
    'syn-macro',
    String.raw`\b(?:UCLASS|USTRUCT|UENUM|UINTERFACE|UPROPERTY|UFUNCTION|UPARAM|UMETA|GENERATED_BODY|GENERATED_UCLASS_BODY|TEXT|LOCTEXT|NSLOCTEXT|UE_LOG|DECLARE_\w+|\w+_API)\b`,
  ],
  [
    'syn-keyword',
    String.raw`#\s*include\b|\b(?:class|struct|enum|public|private|protected|virtual|override|final|const|constexpr|static|void|return|auto|namespace|using|template|typename|new|delete|true|false|nullptr|this|bool)\b`,
  ],
  // Unreal prefixes (UObject, AActor, FName, TArray, EState, IInterface, SWidget) and basic types
  ['syn-type', String.raw`\b(?:(?!UI[A-Z])[UAFTEIS][A-Z][A-Za-z0-9_]*[a-z][A-Za-z0-9_]*|u?int(?:8|16|32|64)|float|double)\b`],
  ['syn-function', String.raw`\b[A-Za-z_]\w*(?=\()`],
  ['syn-number', String.raw`(?<![\w.#])-?\d+(?:\.\d+)?f?\b`],
];

const PATTERN = new RegExp(RULES.map(([, source]) => `(${source})`).join('|'), 'g');

/** Only code with a type, a macro, a scope or a call is read as C++. Names, tags and paths stay plain. */
const IS_CPP =
  /\b(?:(?!UI[A-Z])[UAFTEIS][A-Z][A-Za-z0-9_]*[a-z]\w*|u?int(?:8|16|32|64)|float|double|bool|void|const|nullptr|true|false|virtual|override|UPROPERTY|UFUNCTION|UCLASS|USTRUCT|UENUM|\w+_API)\b|\w::\w|^\w+\(.*\)$|#include|^-?\d+(?:\.\d+)?f?$/;

/**
 * Splits code where a line may break: after `<`, `::`, `.`, `/` and `_`, and between the words of a
 * long name (`Gameplay|Common|UI`). Never in the middle of a word.
 */
export function breakPoints(text: string): string[] {
  return text.split(/(?<=<|::|[_./])(?=\w)|(?<=[a-z0-9])(?=[A-Z])|(?<=\w[A-Z])(?=[A-Z][a-z])/);
}

/** A heading or link that is only the name of a type (`UGameplayPrimaryLayout`) is set as code. */
export function isTypeName(text: string): boolean {
  return /^(?!UI[A-Z])[UAFTEIS][A-Z][A-Za-z0-9_]*[a-z][A-Za-z0-9_]*$/.test(text.trim());
}

export function isCpp(code: string): boolean {
  // Paths (/Game/UI/..., Source/X.h) and console commands are not C++
  return IS_CPP.test(code) && !/^[./]|\w\/\w/.test(code.replace(/\/\/.*|#include.*/g, ''));
}

export function tokenizeCpp(code: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let last = 0;
  for (const match of code.matchAll(PATTERN)) {
    if (match.index > last) tokens.push({ text: code.slice(last, match.index) });
    const group = match.slice(1).findIndex((value) => value !== undefined);
    tokens.push({ text: match[0], className: RULES[group][0] });
    last = match.index + match[0].length;
  }
  if (last < code.length) tokens.push({ text: code.slice(last) });
  return tokens;
}
