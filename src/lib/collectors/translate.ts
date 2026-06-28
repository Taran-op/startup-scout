import translate from "google-translate-api-x";

/**
 * Translates the given text into English if it is not already in English.
 * Returns the original text if translation fails or if it's already English.
 */
export async function translateToEnglish(text: string | undefined): Promise<string | undefined> {
  if (!text || text.trim() === "") {
    return text;
  }

  try {
    const result = await translate(text, { to: "en", autoCorrect: true });
    
    // Only return translated text if it detected a non-English source language
    // and the confidence is reasonably high, or just return the translation.
    // The library usually returns the English text even if the source is English.
    return result.text;
  } catch (error) {
    console.warn("Translation failed for text chunk, returning original:", error);
    return text; // Fallback to original text on failure
  }
}
