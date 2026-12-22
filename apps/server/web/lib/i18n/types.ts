export type SupportedLanguage = 'en' | 'hi' | 'de' | 'es' | 'it' | 'ar';

export type TextDirection = 'ltr' | 'rtl';

export interface LanguageInfo {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  dir: TextDirection;
  flag: string;
}

export const SUPPORTED_LANGUAGES: readonly LanguageInfo[] = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr', flag: '🇬🇧' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr', flag: '🇮🇳' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', dir: 'ltr', flag: '🇩🇪' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr', flag: '🇪🇸' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', dir: 'ltr', flag: '🇮🇹' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl', flag: '🇸🇦' },
] as const;

export interface TranslationDictionary {
  // Brand & Common Nav
  brandName: string;
  navCreate: string;
  navLogin: string;
  navSignup: string;
  navLogout: string;
  navDashboard: string;
  loading: string;
  tryAgain: string;

  // Language & Theme switcher
  languageSelectLabel: string;
  themeSwitchToLight: string;
  themeSwitchToDark: string;
  themeLightLabel: string;
  themeDarkLabel: string;

  // Profile Modal
  profileModalTitle: string;
  profileThemeSection: string;
  profileLanguageSection: string;
  profileCloseBtn: string;

  // Home Page
  homeBadge: string;
  homeHeroTitle1: string;
  homeHeroTitle2: string;
  homeHeroSubtitle: string;
  homeHeroCta: string;
  homeOccasionTitle: string;
  homeHowItWorksTitle: string;
  homeStep1Title: string;
  homeStep1Desc: string;
  homeStep2Title: string;
  homeStep2Desc: string;
  homeStep3Title: string;
  homeStep3Desc: string;
  homeFooterRights: string;

  // Auth pages
  loginTitle: string;
  loginEmailLabel: string;
  loginPasswordLabel: string;
  loginSubmitBtn: string;
  loginNewHere: string;
  loginCreateAccountLink: string;
  loginErrorGeneric: string;

  registerTitle: string;
  registerEmailLabel: string;
  registerPasswordLabel: string;
  registerPasswordRule: string;
  registerConfirmPasswordLabel: string;
  registerSubmitBtn: string;
  registerAlreadyAccount: string;
  registerLoginLink: string;
  registerErrorGeneric: string;

  // Dashboard
  dashboardGreeting: string; // "Hi {name}, welcome back"
  dashboardEmptyTitle: string;
  dashboardEmptyDesc: string;
  dashboardCreateBtn: string;
  dashboardCopyBtn: string;
  dashboardCopied: string;
  dashboardCopyError: string;
  dashboardEditBtn: string;
  dashboardDeleteBtn: string;
  dashboardDeleteTitle: string;
  dashboardDeleteConfirm: string; // "Delete “{title}”?"
  dashboardCancelBtn: string;
  dashboardDeleteError: string;
  dashboardLoadError: string;
  dashboardUntitled: string;

  // Create Flow - Step 1: Event Types
  createBreadcrumbDashboard: string;
  createBreadcrumbCreate: string;
  createHeading: string;
  createSubtitle: string;
  createErrorLoading: string;

  // Create Flow - Step 2: Gallery
  gallerySubtitle: string;
  galleryTemplatesTitle: string; // "{event} templates"
  galleryDeviceDesktop: string;
  galleryDeviceMobile: string;
  galleryErrorLoading: string;
  galleryUseTemplateBtn: string;
  galleryCreatingDraft: string;

  // Editor
  editorEditing: string; // "Editing: {title}"
  editorNotFound: string;
  editorLoadError: string;
  editorStartNew: string;

  // Event Type Labels & Descriptions
  events: Record<
    string,
    {
      label: string;
      description: string;
    }
  >;
}
