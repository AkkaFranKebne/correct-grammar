/*
  Language codes as stored on a check (BCP 47: en-GB, en-US, sv, pl…) and the
  names the UI shows for them. Names follow the page's language, which is
  English for now (design inventory: language names follow the page's language).
  Plain functions with no server code, so client components can use them too.
*/

const names: Record<string, string> = {
  "en-GB": "English (UK)",
  "en-US": "English (US)",
  en: "English",
  sv: "Swedish",
  pl: "Polish",
};

const displayNames = new Intl.DisplayNames(["en"], { type: "language" });

/** "en-GB" → "English (UK)", "de" → "German". The code itself if it isn't a language. */
export function languageName(code: string): string {
  if (names[code]) return names[code];
  try {
    return displayNames.of(code) ?? code;
  } catch {
    return code; // not a valid language code
  }
}

/** The language without its region: "en-GB" → "en", "sv" → "sv". History's filters use it. */
export function baseLanguage(code: string): string {
  return code.split("-")[0]!.toLowerCase();
}
