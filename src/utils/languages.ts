export interface LanguageOption {
  code: string;
  name: string;
  native: string;
  flag: string;
  direction?: 'ltr' | 'rtl';
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'auto', name: 'Auto Detect', native: 'Auto Detect', flag: '🌍', direction: 'ltr' },
  { code: 'ur', name: 'Urdu', native: 'اردو', flag: '🇵🇰', direction: 'rtl' },
  { code: 'roman_urdu', name: 'Roman Urdu / Hindi', native: 'Roman Urdu', flag: '🗣️', direction: 'ltr' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', flag: '🇮🇳', direction: 'ltr' },
  { code: 'en', name: 'English', native: 'English', flag: '🇬🇧', direction: 'ltr' },
  { code: 'ar', name: 'Arabic', native: 'العربية', flag: '🇸🇦', direction: 'rtl' },
  { code: 'ja', name: 'Japanese', native: '日本語', flag: '🇯🇵', direction: 'ltr' },
  { code: 'es', name: 'Spanish', native: 'Español', flag: '🇪🇸', direction: 'ltr' },
  { code: 'fr', name: 'French', native: 'Français', flag: '🇫🇷', direction: 'ltr' },
  { code: 'de', name: 'German', native: 'Deutsch', flag: '🇩🇪', direction: 'ltr' },
  { code: 'pt', name: 'Portuguese', native: 'Português', flag: '🇧🇷', direction: 'ltr' },
  { code: 'ru', name: 'Russian', native: 'Русский', flag: '🇷🇺', direction: 'ltr' },
  { code: 'tr', name: 'Turkish', native: 'Türkçe', flag: '🇹🇷', direction: 'ltr' },
  { code: 'id', name: 'Indonesian', native: 'Bahasa Indonesia', flag: '🇮🇩', direction: 'ltr' },
  { code: 'ms', name: 'Malay', native: 'Bahasa Melayu', flag: '🇲🇾', direction: 'ltr' },
  { code: 'zh', name: 'Chinese', native: '中文', flag: '🇨🇳', direction: 'ltr' },
  { code: 'ko', name: 'Korean', native: '한국어', flag: '🇰🇷', direction: 'ltr' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', flag: '🇧🇩', direction: 'ltr' },
  { code: 'it', name: 'Italian', native: 'Italiano', flag: '🇮🇹', direction: 'ltr' },
  { code: 'nl', name: 'Dutch', native: 'Nederlands', flag: '🇳🇱', direction: 'ltr' },
  { code: 'pl', name: 'Polish', native: 'Polski', flag: '🇵🇱', direction: 'ltr' },
  { code: 'vi', name: 'Vietnamese', native: 'Tiếng Việt', flag: '🇻🇳', direction: 'ltr' },
  { code: 'th', name: 'Thai', native: 'ไทย', flag: '🇹🇭', direction: 'ltr' },
  { code: 'fa', name: 'Persian', native: 'فارسی', flag: '🇮🇷', direction: 'rtl' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', flag: '🇵🇰', direction: 'ltr' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', flag: '🇮🇳', direction: 'ltr' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', flag: '🇮🇳', direction: 'ltr' },
  { code: 'mr', name: 'Marathi', native: 'मराठी', flag: '🇮🇳', direction: 'ltr' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', flag: '🇮🇳', direction: 'ltr' },
  { code: 'uk', name: 'Ukrainian', native: 'Українська', flag: '🇺🇦', direction: 'ltr' },
];

export function getLanguageByCode(code: string): LanguageOption {
  const found = LANGUAGES.find((l) => l.code === code);
  return found || LANGUAGES[0];
}

export function formatLanguageLabel(code: string): string {
  const lang = getLanguageByCode(code);
  return `${lang.flag} ${lang.native}${lang.name !== lang.native ? ` (${lang.name})` : ''}`;
}
