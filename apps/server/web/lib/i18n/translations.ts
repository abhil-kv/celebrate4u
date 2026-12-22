import type { SupportedLanguage, TranslationDictionary } from './types';

export const translations: Record<SupportedLanguage, TranslationDictionary> = {
  en: {
    brandName: "Let's Celebrate",
    navCreate: 'Create',
    navLogin: 'Log in',
    navSignup: 'Sign up free',
    navLogout: 'Log out',
    navDashboard: 'Dashboard',
    loading: 'Loading...',
    tryAgain: 'Try again',

    languageSelectLabel: 'Select language',
    themeSwitchToLight: 'Switch to light theme',
    themeSwitchToDark: 'Switch to dark theme',
    themeLightLabel: 'Light',
    themeDarkLabel: 'Dark',

    profileModalTitle: 'Profile & Preferences',
    profileThemeSection: 'Theme',
    profileLanguageSection: 'Language',
    profileCloseBtn: 'Close',

    homeBadge: '15 event types · 30 hand-crafted templates',
    homeHeroTitle1: 'Beautiful invitations,',
    homeHeroTitle2: 'shared in seconds.',
    homeHeroSubtitle:
      'Pick a celebration, choose a template, customise it your way — then share the link. No apps. No downloads. Just a beautiful URL that opens instantly on any phone.',
    homeHeroCta: "Start creating — it's free",
    homeOccasionTitle: 'Every occasion, beautifully covered',
    homeHowItWorksTitle: 'How it works',
    homeStep1Title: 'Pick your event',
    homeStep1Desc: 'Choose from 15 celebration types, each with 2 unique templates.',
    homeStep2Title: 'Customise it',
    homeStep2Desc: 'Edit text, upload photos, drag elements, and set your theme.',
    homeStep3Title: 'Share the link',
    homeStep3Desc: 'Publish and share your personalised URL — works on any device.',
    homeFooterRights: "© {year} Let's Celebrate. All rights reserved.",

    loginTitle: 'Welcome back',
    loginEmailLabel: 'Email',
    loginPasswordLabel: 'Password',
    loginSubmitBtn: 'Log in',
    loginNewHere: 'New here?',
    loginCreateAccountLink: 'Create an account',
    loginErrorGeneric: 'Unable to sign in. Try again.',

    registerTitle: 'Create your account',
    registerEmailLabel: 'Email',
    registerPasswordLabel: 'Password',
    registerPasswordRule:
      'At least 12 characters, with 1 capital letter, 1 number and 1 special character.',
    registerConfirmPasswordLabel: 'Confirm password',
    registerSubmitBtn: 'Sign up',
    registerAlreadyAccount: 'Already have an account?',
    registerLoginLink: 'Log in',
    registerErrorGeneric: 'Unable to sign up. Try again.',

    dashboardGreeting: 'Hi {name}, welcome back',
    dashboardEmptyTitle: 'You have no invitations yet',
    dashboardEmptyDesc:
      'Pick a celebration, choose a template and share your invitation in minutes.',
    dashboardCreateBtn: 'Create invitation',
    dashboardCopyBtn: 'Copy invite link',
    dashboardCopied: 'Invite link copied',
    dashboardCopyError: 'Unable to copy. Try again.',
    dashboardEditBtn: 'Edit',
    dashboardDeleteBtn: 'Delete',
    dashboardDeleteTitle: 'Delete this invitation?',
    dashboardDeleteConfirm: 'Delete “{title}”? This cannot be undone.',
    dashboardCancelBtn: 'Cancel',
    dashboardDeleteError: 'Unable to delete. Try again.',
    dashboardLoadError: 'Unable to load your invitations.',
    dashboardUntitled: 'Untitled',

    createBreadcrumbDashboard: 'Dashboard',
    createBreadcrumbCreate: 'Create',
    createHeading: 'What are you celebrating?',
    createSubtitle: 'Pick an event type to see its templates.',
    createErrorLoading: 'Could not load event types.',

    gallerySubtitle: 'Live previews with sample details. You can change everything next.',
    galleryTemplatesTitle: '{event} templates',
    galleryDeviceDesktop: 'Desktop',
    galleryDeviceMobile: 'Mobile',
    galleryErrorLoading: 'Could not load templates.',
    galleryUseTemplateBtn: 'Use this template',
    galleryCreatingDraft: 'Creating draft...',

    editorEditing: 'Editing: {title}',
    editorNotFound: 'This draft does not exist.',
    editorLoadError: 'Could not load this draft.',
    editorStartNew: 'Start a new invitation',

    events: {
      wedding: {
        label: 'Wedding',
        description: 'Invite everyone to the big day, from mandap to reception.',
      },
      engagement: {
        label: 'Engagement',
        description: 'Announce the promise and gather loved ones to celebrate it.',
      },
      birthday: {
        label: 'Birthday',
        description: 'Another trip around the sun, worth a party.',
      },
      anniversary: {
        label: 'Anniversary',
        description: 'Celebrate years of love, memories and milestones.',
      },
      'bride-to-be': {
        label: 'Bride-to-Be',
        description: 'A bridal shower or bachelorette for the bride tribe.',
      },
      'groom-to-be': {
        label: 'Groom-to-Be',
        description: 'One last celebration with the groom and his crew.',
      },
      'baby-shower': {
        label: 'Baby Shower',
        description: 'Welcome the little one with gifts, games and wishes.',
      },
      'gender-reveal': {
        label: 'Gender Reveal',
        description: 'Pink or blue? Gather friends and family for the big reveal.',
      },
      'naming-ceremony': {
        label: 'Naming Ceremony',
        description: 'Share the moment your baby receives their name.',
      },
      housewarming: {
        label: 'Housewarming',
        description: 'Open the doors of your new home for blessings and cheer.',
      },
      'religious-ceremony': {
        label: 'Religious Ceremony',
        description: 'Invite your community to a pooja, prayer or sacred gathering.',
      },
      graduation: {
        label: 'Graduation',
        description: 'Celebrate a hard-earned degree and what comes next.',
      },
      retirement: {
        label: 'Retirement',
        description: 'Honour a career and toast the next chapter.',
      },
      'corporate-event': {
        label: 'Corporate Event',
        description: 'Summits, launches and team events with agenda and speakers.',
      },
      'party-get-together': {
        label: 'Party & Get-Together',
        description: 'Any reason to get everyone together for a good time.',
      },
    },
  },

  hi: {
    brandName: 'लेफ्ट्स सेलिब्रेट',
    navCreate: 'बनाएं',
    navLogin: 'लॉग इन',
    navSignup: 'मुफ़्त साइन अप',
    navLogout: 'लॉग आउट',
    navDashboard: 'डैशबोर्ड',
    loading: 'लोड हो रहा है...',
    tryAgain: 'पुनः प्रयास करें',

    languageSelectLabel: 'भाषा चुनें',
    themeSwitchToLight: 'लाइट थीम पर स्विच करें',
    themeSwitchToDark: 'डार्क थीम पर स्विच करें',
    themeLightLabel: 'लाइट',
    themeDarkLabel: 'डार्क',

    profileModalTitle: 'प्रोफ़ाइल और प्राथमिकताएं',
    profileThemeSection: 'थीम',
    profileLanguageSection: 'भाषा',
    profileCloseBtn: 'बंद करें',

    homeBadge: '15 समारोह प्रकार · 30 विशेष टेम्पलेट',
    homeHeroTitle1: 'खूबसूरत निमंत्रण पत्र,',
    homeHeroTitle2: 'मिनटों में साझा करें।',
    homeHeroSubtitle:
      'उत्सव चुनें, टेम्पलेट पसंद करें, अपने अनुसार सजाएं — और लिंक भेजें। न कोई ऐप, न कोई डाउनलोड। सिर्फ एक सुंदर लिंक जो हर फ़ोन पर तुरंत खुलता है।',
    homeHeroCta: 'बनाना शुरू करें — यह मुफ़्त है',
    homeOccasionTitle: 'हर अवसर के लिए बेहतरीन विकल्प',
    homeHowItWorksTitle: 'यह कैसे काम करता है',
    homeStep1Title: 'अवसर चुनें',
    homeStep1Desc:
      '15 उत्सव श्रेणियों में से चुनें, प्रत्येक में 2 अनोखे टेम्पलेट उपलब्ध हैं।',
    homeStep2Title: 'कस्टमाइज़ करें',
    homeStep2Desc: 'टेक्स्ट बदलें, फोटो अपलोड करें, तत्व जोड़ें और अपनी थीम सेट करें।',
    homeStep3Title: 'लिंक साझा करें',
    homeStep3Desc:
      'अपना व्यक्तिगत लिंक प्रकाशित कर साझा करें — सभी डिवाइस पर काम करता है।',
    homeFooterRights: '© {year} लेट्स सेलिब्रेट। सर्वाधिकार सुरक्षित।',

    loginTitle: 'वापसी पर स्वागत है',
    loginEmailLabel: 'ईमेल',
    loginPasswordLabel: 'पासवर्ड',
    loginSubmitBtn: 'लॉग इन करें',
    loginNewHere: 'नए उपयोगकर्ता हैं?',
    loginCreateAccountLink: 'खाता बनाएं',
    loginErrorGeneric: 'साइन इन करने में असमर्थ। कृपया पुनः प्रयास करें।',

    registerTitle: 'अपना खाता बनाएं',
    registerEmailLabel: 'ईमेल',
    registerPasswordLabel: 'पासवर्ड',
    registerPasswordRule:
      'कम से कम 12 अक्षर, जिसमें 1 बड़ा अक्षर, 1 संख्या और 1 विशेष वर्ण होना आवश्यक है।',
    registerConfirmPasswordLabel: 'पासवर्ड की पुष्टि करें',
    registerSubmitBtn: 'साइन अप करें',
    registerAlreadyAccount: 'क्या आपके पास पहले से खाता है?',
    registerLoginLink: 'लॉग इन करें',
    registerErrorGeneric: 'साइन अप करने में असमर्थ। कृपया पुनः प्रयास करें।',

    dashboardGreeting: 'नमस्ते {name}, वापसी पर स्वागत है',
    dashboardEmptyTitle: 'आपके पास अभी कोई निमंत्रण नहीं है',
    dashboardEmptyDesc:
      'उत्सव चुनें, टेम्पलेट पसंद करें और कुछ ही मिनटों में अपना निमंत्रण साझा करें।',
    dashboardCreateBtn: 'निमंत्रण बनाएं',
    dashboardCopyBtn: 'आमंत्रण लिंक कॉपी करें',
    dashboardCopied: 'आमंत्रण लिंक कॉपी हो गया',
    dashboardCopyError: 'कॉपी नहीं हो सका। फिर कोशिश करें।',
    dashboardEditBtn: 'संपादित करें',
    dashboardDeleteBtn: 'हटाएं',
    dashboardDeleteTitle: 'यह निमंत्रण हटाएं?',
    dashboardDeleteConfirm: '“{title}” हटाएं? इसे वापस नहीं किया जा सकता।',
    dashboardCancelBtn: 'रद्द करें',
    dashboardDeleteError: 'हटाया नहीं जा सका। फिर कोशिश करें।',
    dashboardLoadError: 'आपके निमंत्रण लोड नहीं हो सके।',
    dashboardUntitled: 'बिना शीर्षक',

    createBreadcrumbDashboard: 'डैशबोर्ड',
    createBreadcrumbCreate: 'बनाएं',
    createHeading: 'आप क्या उत्सव मना रहे हैं?',
    createSubtitle: 'टेम्पलेट देखने के लिए एक कार्यक्रम प्रकार चुनें।',
    createErrorLoading: 'कार्यक्रम प्रकार लोड नहीं हो सके।',

    gallerySubtitle: 'नमूना विवरण के साथ लाइव पूर्वावलोकन। आप आगे सब कुछ बदल सकते हैं।',
    galleryTemplatesTitle: '{event} टेम्पलेट्स',
    galleryDeviceDesktop: 'डेस्कटॉप',
    galleryDeviceMobile: 'मोबाइल',
    galleryErrorLoading: 'टेम्पलेट लोड नहीं हो सके।',
    galleryUseTemplateBtn: 'इस टेम्पलेट का उपयोग करें',
    galleryCreatingDraft: 'ड्राफ्ट तैयार हो रहा है...',

    editorEditing: 'संपादन: {title}',
    editorNotFound: 'यह ड्राफ्ट मौजूद नहीं है।',
    editorLoadError: 'इस ड्राफ्ट को लोड नहीं किया जा सका।',
    editorStartNew: 'नया निमंत्रण शुरू करें',

    events: {
      wedding: {
        label: 'विवाह',
        description: 'मंडप से रिसेप्शन तक, सभी को इस ख़ास दिन पर आमंत्रित करें।',
      },
      engagement: {
        label: 'सगाई',
        description: 'इस वादे का एलान करें और अपनों को जश्न के लिए बुलाएं।',
      },
      birthday: {
        label: 'जन्मदिन',
        description: 'जीवन का एक और खूबसूरत साल, पार्टी तो बनती है।',
      },
      anniversary: {
        label: 'सालगिरह',
        description: 'प्यार, यादों और मील के पत्थरों के वर्षों का जश्न मनाएं।',
      },
      'bride-to-be': {
        label: 'दुल्हन की पार्टी',
        description: 'दुल्हन और उसकी सहेलियों के लिए एक खास ब्राइडल शॉवर।',
      },
      'groom-to-be': {
        label: 'दूल्हे की पार्टी',
        description: 'दूल्हे और उसके दोस्तों के साथ एक यादगार जश्न।',
      },
      'baby-shower': {
        label: 'गोद भराई',
        description: 'उपहारों, खेलों और शुभकामनाओं के साथ नन्हे मेहमान का स्वागत करें।',
      },
      'gender-reveal': {
        label: 'जेंडर रिवील',
        description:
          'गुलाबी या नीला? बड़े खुलासे के लिए परिवार और दोस्तों को इकट्ठा करें।',
      },
      'naming-ceremony': {
        label: 'नामकरण संस्कार',
        description: 'उस पल को साझा करें जब आपके बच्चे को उसका नाम मिले।',
      },
      housewarming: {
        label: 'गृह प्रवेश',
        description: 'आशीर्वाद और खुशियों के लिए अपने नए घर के दरवाजे खोलें।',
      },
      'religious-ceremony': {
        label: 'धार्मिक समारोह',
        description: 'पूजा, प्रार्थना या धार्मिक सभा के लिए सभी को आमंत्रित करें।',
      },
      graduation: {
        label: 'दीक्षांत समारोह',
        description: 'अपनी डिग्री और उज्ज्वल भविष्य का जश्न मनाएं।',
      },
      retirement: {
        label: 'सेवानिवृत्ति',
        description: 'सफल करियर का सम्मान करें और नए अध्याय का स्वागत करें।',
      },
      'corporate-event': {
        label: 'कॉर्पोरेट कार्यक्रम',
        description: 'शिखर सम्मेलन, उत्पाद लॉन्च और टीम कार्यक्रम।',
      },
      'party-get-together': {
        label: 'पार्टी व मिलन',
        description: 'सबको एक साथ लाने और मस्ती करने का कोई भी बहाना।',
      },
    },
  },

  de: {
    brandName: "Let's Celebrate",
    navCreate: 'Erstellen',
    navLogin: 'Anmelden',
    navSignup: 'Kostenlos registrieren',
    navLogout: 'Abmelden',
    navDashboard: 'Übersicht',
    loading: 'Laden...',
    tryAgain: 'Erneut versuchen',

    languageSelectLabel: 'Sprache wählen',
    themeSwitchToLight: 'Zum hellen Design wechseln',
    themeSwitchToDark: 'Zum dunklen Design wechseln',
    themeLightLabel: 'Hell',
    themeDarkLabel: 'Dunkel',

    profileModalTitle: 'Profil & Einstellungen',
    profileThemeSection: 'Design',
    profileLanguageSection: 'Sprache',
    profileCloseBtn: 'Schließen',

    homeBadge: '15 Event-Arten · 30 handgefertigte Vorlagen',
    homeHeroTitle1: 'Wunderschöne Einladungen,',
    homeHeroTitle2: 'in Sekunden geteilt.',
    homeHeroSubtitle:
      'Wählen Sie einen Anlass, suchen Sie eine Vorlage aus, passen Sie alles an — und teilen Sie den Link. Keine Apps. Keine Downloads. Einfach ein eleganter Link.',
    homeHeroCta: 'Jetzt kostenlos erstellen',
    homeOccasionTitle: 'Jeder Anlass, perfekt gestaltet',
    homeHowItWorksTitle: 'So funktioniert es',
    homeStep1Title: 'Anlass wählen',
    homeStep1Desc: 'Wählen Sie aus 15 Kategorien mit je 2 individuellen Vorlagen.',
    homeStep2Title: 'Individuell anpassen',
    homeStep2Desc:
      'Texte bearbeiten, Fotos hochladen, Elemente anordnen und Farben wählen.',
    homeStep3Title: 'Link teilen',
    homeStep3Desc:
      'Veröffentlichen und teilen Sie Ihren Link — funktioniert auf jedem Gerät.',
    homeFooterRights: "© {year} Let's Celebrate. Alle Rechte vorbehalten.",

    loginTitle: 'Willkommen zurück',
    loginEmailLabel: 'E-Mail',
    loginPasswordLabel: 'Passwort',
    loginSubmitBtn: 'Anmelden',
    loginNewHere: 'Neu hier?',
    loginCreateAccountLink: 'Konto erstellen',
    loginErrorGeneric: 'Anmeldung fehlgeschlagen. Bitte erneut versuchen.',

    registerTitle: 'Konto erstellen',
    registerEmailLabel: 'E-Mail',
    registerPasswordLabel: 'Passwort',
    registerPasswordRule:
      'Mindestens 12 Zeichen, mit 1 Großbuchstaben, 1 Zahl und 1 Sonderzeichen.',
    registerConfirmPasswordLabel: 'Passwort bestätigen',
    registerSubmitBtn: 'Registrieren',
    registerAlreadyAccount: 'Haben Sie bereits ein Konto?',
    registerLoginLink: 'Anmelden',
    registerErrorGeneric: 'Registrierung fehlgeschlagen. Bitte erneut versuchen.',

    dashboardGreeting: 'Hallo {name}, willkommen zurück',
    dashboardEmptyTitle: 'Sie haben noch keine Einladungen',
    dashboardEmptyDesc:
      'Wählen Sie eine Feier, suchen Sie eine Vorlage aus und teilen Sie Ihre Einladung in wenigen Minuten.',
    dashboardCreateBtn: 'Einladung erstellen',
    dashboardCopyBtn: 'Einladungslink kopieren',
    dashboardCopied: 'Einladungslink kopiert',
    dashboardCopyError: 'Kopieren fehlgeschlagen. Bitte erneut versuchen.',
    dashboardEditBtn: 'Bearbeiten',
    dashboardDeleteBtn: 'Löschen',
    dashboardDeleteTitle: 'Diese Einladung löschen?',
    dashboardDeleteConfirm:
      '„{title}“ löschen? Dies kann nicht rückgängig gemacht werden.',
    dashboardCancelBtn: 'Abbrechen',
    dashboardDeleteError: 'Löschen fehlgeschlagen. Bitte erneut versuchen.',
    dashboardLoadError: 'Ihre Einladungen konnten nicht geladen werden.',
    dashboardUntitled: 'Ohne Titel',

    createBreadcrumbDashboard: 'Übersicht',
    createBreadcrumbCreate: 'Erstellen',
    createHeading: 'Was feiern Sie?',
    createSubtitle: 'Wählen Sie einen Anlass, um die passenden Vorlagen zu sehen.',
    createErrorLoading: 'Anlässe konnten nicht geladen werden.',

    gallerySubtitle: 'Live-Vorschau mit Beispieldaten. Sie können danach alles anpassen.',
    galleryTemplatesTitle: '{event}-Vorlagen',
    galleryDeviceDesktop: 'Desktop',
    galleryDeviceMobile: 'Mobil',
    galleryErrorLoading: 'Vorlagen konnten nicht geladen werden.',
    galleryUseTemplateBtn: 'Diese Vorlage verwenden',
    galleryCreatingDraft: 'Entwurf wird erstellt...',

    editorEditing: 'Bearbeiten: {title}',
    editorNotFound: 'Dieser Entwurf existiert nicht.',
    editorLoadError: 'Entwurf konnte nicht geladen werden.',
    editorStartNew: 'Neue Einladung erstellen',

    events: {
      wedding: {
        label: 'Hochzeit',
        description:
          'Laden Sie alle zum großen Tag ein, von der Zeremonie bis zum Empfang.',
      },
      engagement: {
        label: 'Verlobung',
        description: 'Verkünden Sie das Versprechen und feiern Sie mit Ihren Liebsten.',
      },
      birthday: {
        label: 'Geburtstag',
        description: 'Ein weiteres Lebensjahr, das gefeiert werden sollte.',
      },
      anniversary: {
        label: 'Jubiläum',
        description: 'Feiern Sie Jahre voller Liebe, Erinnerungen und Meilensteine.',
      },
      'bride-to-be': {
        label: 'Brautparty',
        description: 'Eine Brautparty oder Junggesellinnenabschied für die Braut.',
      },
      'groom-to-be': {
        label: 'Bräutigamparty',
        description: 'Eine letzte Feier mit dem Bräutigam und seinen Freunden.',
      },
      'baby-shower': {
        label: 'Babyparty',
        description: 'Begrüßen Sie das Neugeborene mit Geschenken, Spielen und Wünschen.',
      },
      'gender-reveal': {
        label: 'Geschlechtsenthüllung',
        description: 'Rosa oder Blau? Bringen Sie Freunde und Familie zusammen.',
      },
      'naming-ceremony': {
        label: 'Namensgebungsfeier',
        description: 'Teilen Sie den Moment, in dem Ihr Baby seinen Namen erhält.',
      },
      housewarming: {
        label: 'Einweihungsfeier',
        description: 'Öffnen Sie die Türen Ihres neuen Zuhauses für Segen und Freude.',
      },
      'religious-ceremony': {
        label: 'Religiöse Feier',
        description: 'Laden Sie Ihre Gemeinde zu einem Gebet oder einer Versammlung ein.',
      },
      graduation: {
        label: 'Abschlussfeier',
        description: 'Feiern Sie den verdienten Abschluss und die Zukunft.',
      },
      retirement: {
        label: 'Ruhestand',
        description:
          'Würdigen Sie eine Karriere und stoßen Sie auf das nächste Kapitel an.',
      },
      'corporate-event': {
        label: 'Firmenevent',
        description: 'Gipfeltreffen, Produkteinführungen und Teamevents.',
      },
      'party-get-together': {
        label: 'Party & Treffen',
        description: 'Jeder Anlass ist perfekt für eine gemeinsame Feier.',
      },
    },
  },

  es: {
    brandName: "Let's Celebrate",
    navCreate: 'Crear',
    navLogin: 'Iniciar sesión',
    navSignup: 'Regístrate gratis',
    navLogout: 'Cerrar sesión',
    navDashboard: 'Panel',
    loading: 'Cargando...',
    tryAgain: 'Intentar de nuevo',

    languageSelectLabel: 'Seleccionar idioma',
    themeSwitchToLight: 'Cambiar a tema claro',
    themeSwitchToDark: 'Cambiar a tema oscuro',
    themeLightLabel: 'Claro',
    themeDarkLabel: 'Oscuro',

    profileModalTitle: 'Perfil y Preferencias',
    profileThemeSection: 'Tema',
    profileLanguageSection: 'Idioma',
    profileCloseBtn: 'Cerrar',

    homeBadge: '15 tipos de eventos · 30 plantillas artesanales',
    homeHeroTitle1: 'Invitaciones hermosas,',
    homeHeroTitle2: 'compartidas en segundos.',
    homeHeroSubtitle:
      'Elige una celebración, selecciona una plantilla, personalízala a tu gusto y comparte el enlace. Sin descargas. Solo una URL que se abre al instante en cualquier móvil.',
    homeHeroCta: 'Empieza a crear — es gratis',
    homeOccasionTitle: 'Cada ocasión, perfectamente cubierta',
    homeHowItWorksTitle: 'Cómo funciona',
    homeStep1Title: 'Elige tu evento',
    homeStep1Desc:
      'Selecciona entre 15 tipos de celebraciones con 2 plantillas únicas cada una.',
    homeStep2Title: 'Personalízala',
    homeStep2Desc: 'Edita el texto, sube fotos, organiza elementos y define tus colores.',
    homeStep3Title: 'Comparte el enlace',
    homeStep3Desc: 'Publica y comparte tu enlace personalizado en cualquier dispositivo.',
    homeFooterRights: "© {year} Let's Celebrate. Todos los derechos reservados.",

    loginTitle: 'Bienvenido de nuevo',
    loginEmailLabel: 'Correo electrónico',
    loginPasswordLabel: 'Contraseña',
    loginSubmitBtn: 'Iniciar sesión',
    loginNewHere: '¿Eres nuevo aquí?',
    loginCreateAccountLink: 'Crear una cuenta',
    loginErrorGeneric: 'No se pudo iniciar sesión. Inténtalo de nuevo.',

    registerTitle: 'Crea tu cuenta',
    registerEmailLabel: 'Correo electrónico',
    registerPasswordLabel: 'Contraseña',
    registerPasswordRule:
      'Mínimo 12 caracteres, con 1 mayúscula, 1 número y 1 carácter especial.',
    registerConfirmPasswordLabel: 'Confirmar contraseña',
    registerSubmitBtn: 'Registrarse',
    registerAlreadyAccount: '¿Ya tienes una cuenta?',
    registerLoginLink: 'Iniciar sesión',
    registerErrorGeneric: 'No se pudo registrar. Inténtalo de nuevo.',

    dashboardGreeting: 'Hola {name}, bienvenido de nuevo',
    dashboardEmptyTitle: 'Aún no tienes invitaciones',
    dashboardEmptyDesc:
      'Elige una celebración, escoge una plantilla y comparte tu invitación en minutos.',
    dashboardCreateBtn: 'Crear invitación',
    dashboardCopyBtn: 'Copiar enlace de invitación',
    dashboardCopied: 'Enlace de invitación copiado',
    dashboardCopyError: 'No se pudo copiar. Inténtalo de nuevo.',
    dashboardEditBtn: 'Editar',
    dashboardDeleteBtn: 'Eliminar',
    dashboardDeleteTitle: '¿Eliminar esta invitación?',
    dashboardDeleteConfirm: '¿Eliminar “{title}”? Esta acción no se puede deshacer.',
    dashboardCancelBtn: 'Cancelar',
    dashboardDeleteError: 'No se pudo eliminar. Inténtalo de nuevo.',
    dashboardLoadError: 'No se pudieron cargar tus invitaciones.',
    dashboardUntitled: 'Sin título',

    createBreadcrumbDashboard: 'Panel',
    createBreadcrumbCreate: 'Crear',
    createHeading: '¿Qué estás celebrando?',
    createSubtitle: 'Elige un tipo de evento para ver sus plantillas.',
    createErrorLoading: 'No se pudieron cargar los tipos de eventos.',

    gallerySubtitle:
      'Vista previa en vivo con datos de muestra. Podrás personalizarlo todo luego.',
    galleryTemplatesTitle: 'Plantillas de {event}',
    galleryDeviceDesktop: 'Escritorio',
    galleryDeviceMobile: 'Móvil',
    galleryErrorLoading: 'No se pudieron cargar las plantillas.',
    galleryUseTemplateBtn: 'Usar esta plantilla',
    galleryCreatingDraft: 'Creando borrador...',

    editorEditing: 'Editando: {title}',
    editorNotFound: 'Este borrador no existe.',
    editorLoadError: 'No se pudo cargar este borrador.',
    editorStartNew: 'Crear una nueva invitación',

    events: {
      wedding: {
        label: 'Boda',
        description: 'Invita a todos al gran día, desde la ceremonia hasta la recepción.',
      },
      engagement: {
        label: 'Compromiso',
        description: 'Anuncia la promesa y reúne a tus seres queridos para celebrarlo.',
      },
      birthday: {
        label: 'Cumpleaños',
        description: 'Otra vuelta al sol que merece una gran fiesta.',
      },
      anniversary: {
        label: 'Aniversario',
        description: 'Celebra años de amor, recuerdos y momentos especiales.',
      },
      'bride-to-be': {
        label: 'Despedida de Soltera',
        description: 'Una fiesta especial para la futura novia y sus amigas.',
      },
      'groom-to-be': {
        label: 'Despedida de Soltero',
        description: 'Una última celebración con el novio y sus amigos.',
      },
      'baby-shower': {
        label: 'Baby Shower',
        description: 'Da la bienvenida al bebé con regalos, juegos y buenos deseos.',
      },
      'gender-reveal': {
        label: 'Revelación de Género',
        description: '¿Rosa o azul? Reúne a familiares y amigos para la gran revelación.',
      },
      'naming-ceremony': {
        label: 'Ceremonia de Nombre',
        description: 'Comparte el momento en que tu bebé recibe su nombre.',
      },
      housewarming: {
        label: 'Inauguración de Casa',
        description: 'Abre las puertas de tu nuevo hogar para bendiciones y alegría.',
      },
      'religious-ceremony': {
        label: 'Ceremonia Religiosa',
        description: 'Invita a tu comunidad a una misa, oración o encuentro sagrado.',
      },
      graduation: {
        label: 'Graduación',
        description: 'Celebra el título obtenido y el emocionante futuro.',
      },
      retirement: {
        label: 'Jubilación',
        description: 'Honra una gran trayectoria y brinda por la nueva etapa.',
      },
      'corporate-event': {
        label: 'Evento Corporativo',
        description: 'Cumbres, lanzamientos y eventos de equipo con agenda.',
      },
      'party-get-together': {
        label: 'Fiesta y Reunión',
        description: 'Cualquier motivo para reunirse y pasar un buen rato.',
      },
    },
  },

  it: {
    brandName: "Let's Celebrate",
    navCreate: 'Crea',
    navLogin: 'Accedi',
    navSignup: 'Registrati gratis',
    navLogout: 'Disconnetti',
    navDashboard: 'Bacheca',
    loading: 'Caricamento...',
    tryAgain: 'Riprova',

    languageSelectLabel: 'Seleziona lingua',
    themeSwitchToLight: 'Passa al tema chiaro',
    themeSwitchToDark: 'Passa al tema scuro',
    themeLightLabel: 'Chiaro',
    themeDarkLabel: 'Scuro',

    profileModalTitle: 'Profilo e Preferenze',
    profileThemeSection: 'Tema',
    profileLanguageSection: 'Lingua',
    profileCloseBtn: 'Chiudi',

    homeBadge: '15 tipi di eventi · 30 modelli artigianali',
    homeHeroTitle1: 'Inviti splendidi,',
    homeHeroTitle2: 'condivisi in pochi secondi.',
    homeHeroSubtitle:
      'Scegli una celebrazione, seleziona un modello, personalizzalo a tuo piacimento e condividi il link. Nessuna app. Nessun download. Solo un link elegante.',
    homeHeroCta: 'Inizia a creare — è gratis',
    homeOccasionTitle: 'Ogni occasione, coperta con stile',
    homeHowItWorksTitle: 'Come funziona',
    homeStep1Title: 'Scegli il tuo evento',
    homeStep1Desc: 'Scegli tra 15 categorie con 2 modelli unici per ciascuna.',
    homeStep2Title: 'Personalizzalo',
    homeStep2Desc: 'Modifica testi, carica foto, sposta elementi e definisci i colori.',
    homeStep3Title: 'Condividi il link',
    homeStep3Desc: 'Pubblica e invia il tuo URL personalizzato su qualsiasi dispositivo.',
    homeFooterRights: "© {year} Let's Celebrate. Tutti i diritti riservati.",

    loginTitle: 'Bentornato',
    loginEmailLabel: 'Email',
    loginPasswordLabel: 'Password',
    loginSubmitBtn: 'Accedi',
    loginNewHere: 'Nuovo qui?',
    loginCreateAccountLink: 'Crea un account',
    loginErrorGeneric: 'Accesso non riuscito. Riprova.',

    registerTitle: 'Crea il tuo account',
    registerEmailLabel: 'Email',
    registerPasswordLabel: 'Password',
    registerPasswordRule:
      'Almeno 12 caratteri, con 1 lettera maiuscola, 1 numero e 1 carattere speciale.',
    registerConfirmPasswordLabel: 'Conferma password',
    registerSubmitBtn: 'Registrati',
    registerAlreadyAccount: 'Hai già un account?',
    registerLoginLink: 'Accedi',
    registerErrorGeneric: 'Registrazione non riuscita. Riprova.',

    dashboardGreeting: 'Ciao {name}, bentornato',
    dashboardEmptyTitle: 'Non hai ancora inviti',
    dashboardEmptyDesc:
      'Scegli una celebrazione, seleziona un modello e condividi il tuo invito in pochi minuti.',
    dashboardCreateBtn: 'Crea invito',
    dashboardCopyBtn: 'Copia link di invito',
    dashboardCopied: 'Link di invito copiato',
    dashboardCopyError: 'Impossibile copiare. Riprova.',
    dashboardEditBtn: 'Modifica',
    dashboardDeleteBtn: 'Elimina',
    dashboardDeleteTitle: 'Eliminare questo invito?',
    dashboardDeleteConfirm:
      'Eliminare “{title}”? Questa azione non può essere annullata.',
    dashboardCancelBtn: 'Annulla',
    dashboardDeleteError: 'Impossibile eliminare. Riprova.',
    dashboardLoadError: 'Impossibile caricare i tuoi inviti.',
    dashboardUntitled: 'Senza titolo',

    createBreadcrumbDashboard: 'Bacheca',
    createBreadcrumbCreate: 'Crea',
    createHeading: 'Cosa stai festeggiando?',
    createSubtitle: 'Scegli un tipo di evento per visualizzare i modelli disponibili.',
    createErrorLoading: 'Impossibile caricare i tipi di evento.',

    gallerySubtitle:
      'Anteprima dal vivo con dati di esempio. Potrai modificare tutto dopo.',
    galleryTemplatesTitle: 'Modelli per {event}',
    galleryDeviceDesktop: 'Desktop',
    galleryDeviceMobile: 'Mobile',
    galleryErrorLoading: 'Impossibile caricare i modelli.',
    galleryUseTemplateBtn: 'Usa questo modello',
    galleryCreatingDraft: 'Creazione bozza...',

    editorEditing: 'Modifica: {title}',
    editorNotFound: 'Questa bozza non esiste.',
    editorLoadError: 'Impossibile caricare la bozza.',
    editorStartNew: 'Crea un nuovo invito',

    events: {
      wedding: {
        label: 'Matrimonio',
        description: 'Invita tutti al grande giorno, dalla cerimonia al ricevimento.',
      },
      engagement: {
        label: 'Fidanzamento',
        description: 'Annuncia la promessa e riunisci i tuoi cari per festeggiare.',
      },
      birthday: {
        label: 'Compleanno',
        description: 'Un altro anno da festeggiare alla grande.',
      },
      anniversary: {
        label: 'Anniversario',
        description: 'Festeggia anni d’amore, ricordi e traguardi speciali.',
      },
      'bride-to-be': {
        label: 'Addio al Nubilato',
        description: 'Una festa speciale per la futura sposa e le sue amiche.',
      },
      'groom-to-be': {
        label: 'Addio al Celibato',
        description: 'Un’ultima celebrazione con lo sposo e i suoi amici.',
      },
      'baby-shower': {
        label: 'Baby Shower',
        description: 'Dai il benvenuto al piccolo con regali, giochi e auguri.',
      },
      'gender-reveal': {
        label: 'Rivelazione del Genere',
        description: 'Rosa o blu? Riunisci tutti per la grande rivelazione.',
      },
      'naming-ceremony': {
        label: 'Cerimonia del Nome',
        description: 'Condividi il momento in cui il tuo bambino riceve il suo nome.',
      },
      housewarming: {
        label: 'Festa della Nuova Casa',
        description: 'Apri le porte della nuova casa ad auguri e gioia.',
      },
      'religious-ceremony': {
        label: 'Cerimonia Religiosa',
        description: 'Invita la comunità a una preghiera o cerimonia sacra.',
      },
      graduation: {
        label: 'Laurea',
        description: 'Festeggia il traguardo raggiunto e il futuro che ti aspetta.',
      },
      retirement: {
        label: 'Pensionamento',
        description: 'Celebra una grande carriera e brinda al prossimo capitolo.',
      },
      'corporate-event': {
        label: 'Evento Aziendale',
        description: 'Conferenze, lanci di prodotto ed eventi di team.',
      },
      'party-get-together': {
        label: 'Festa e Incontro',
        description: 'Ogni scusa è buona per stare insieme e divertirsi.',
      },
    },
  },

  ar: {
    brandName: 'ليتس سيلبريت',
    navCreate: 'إنشاء',
    navLogin: 'تسجيل الدخول',
    navSignup: 'سجل مجاناً',
    navLogout: 'تسجيل الخروج',
    navDashboard: 'لوحة التحكم',
    loading: 'جارٍ التحميل...',
    tryAgain: 'حاول مجدداً',

    languageSelectLabel: 'اختر اللغة',
    themeSwitchToLight: 'التبديل إلى المظهر الفاتح',
    themeSwitchToDark: 'التبديل إلى المظهر الداكن',
    themeLightLabel: 'فاتح',
    themeDarkLabel: 'داكن',

    profileModalTitle: 'الملف الشخصي والتفضيلات',
    profileThemeSection: 'المظهر',
    profileLanguageSection: 'اللغة',
    profileCloseBtn: 'إغلاق',

    homeBadge: '15 نوعاً من المناسبات · 30 قالباً مصمماً بعناية',
    homeHeroTitle1: 'بطاقات دعوة راقية،',
    homeHeroTitle2: 'تُشارك في ثوانٍ.',
    homeHeroSubtitle:
      'اختر مناسبتك، وحدد القالب الأنسب، وخصصه بأسلوبك — ثم شارك الرابط. بدون تطبيقات أو تنزيل. فقط رابط مميز يفتح فوراً على أي هاتف.',
    homeHeroCta: 'ابدأ الإنشاء الآن — مجاناً',
    homeOccasionTitle: 'كل مناسبة، بتصميم فاخر ومناسب',
    homeHowItWorksTitle: 'كيف تعمل المنصة',
    homeStep1Title: 'اختر مناسبتك',
    homeStep1Desc: 'اختر من بين 15 مناسبة مختلفة مع قالبين فريدين لكل منها.',
    homeStep2Title: 'خصص دعوتك',
    homeStep2Desc: 'عدل النصوص، وارفع الصور، ورتب العناصر، واختر الألوان المناسبة.',
    homeStep3Title: 'شارك الرابط',
    homeStep3Desc: 'انشر وشارك الرابط المخصص لدعوتك — يعمل بانسيابية على جميع الأجهزة.',
    homeFooterRights: '© {year} ليتس سيلبريت. جميع الحقوق محفوظة.',

    loginTitle: 'مرحباً بك مجدداً',
    loginEmailLabel: 'البريد الإلكتروني',
    loginPasswordLabel: 'كلمة المرور',
    loginSubmitBtn: 'تسجيل الدخول',
    loginNewHere: 'مستخدم جديد؟',
    loginCreateAccountLink: 'إنشاء حساب جديد',
    loginErrorGeneric: 'تعذر تسجيل الدخول. يرجى المحاولة مرة أخرى.',

    registerTitle: 'إنشاء حسابك',
    registerEmailLabel: 'البريد الإلكتروني',
    registerPasswordLabel: 'كلمة المرور',
    registerPasswordRule:
      '12 حرفاً على الأقل، تشمل حرفاً كبيراً واحداً، ورقماً واحداً ورمزاً خاصاً.',
    registerConfirmPasswordLabel: 'تأكيد كلمة المرور',
    registerSubmitBtn: 'إنشاء الحساب',
    registerAlreadyAccount: 'هل لديك حساب بالفعل؟',
    registerLoginLink: 'تسجيل الدخول',
    registerErrorGeneric: 'تعذر إنشاء الحساب. يرجى المحاولة مرة أخرى.',

    dashboardGreeting: 'أهلاً {name}، مرحباً بعودتك',
    dashboardEmptyTitle: 'ليس لديك أي دعوات بعد',
    dashboardEmptyDesc:
      'اختر مناسبة، وحدد قالباً، وشارك دعوتك الفاخرة خلال دقائق معدودة.',
    dashboardCreateBtn: 'إنشاء دعوة',
    dashboardCopyBtn: 'نسخ رابط الدعوة',
    dashboardCopied: 'تم نسخ رابط الدعوة',
    dashboardCopyError: 'تعذر النسخ. حاول مرة أخرى.',
    dashboardEditBtn: 'تعديل',
    dashboardDeleteBtn: 'حذف',
    dashboardDeleteTitle: 'حذف هذه الدعوة؟',
    dashboardDeleteConfirm: 'حذف “{title}”؟ لا يمكن التراجع عن هذا الإجراء.',
    dashboardCancelBtn: 'إلغاء',
    dashboardDeleteError: 'تعذر الحذف. حاول مرة أخرى.',
    dashboardLoadError: 'تعذر تحميل دعواتك.',
    dashboardUntitled: 'بدون عنوان',

    createBreadcrumbDashboard: 'لوحة التحكم',
    createBreadcrumbCreate: 'إنشاء',
    createHeading: 'ما هي مناسبتك القادمة؟',
    createSubtitle: 'اختر نوع المناسبة لاستعراض القوالب المتاحة لها.',
    createErrorLoading: 'تعذر تحميل أنواع المناسبات.',

    gallerySubtitle: 'معاينة حية مع بيانات تجريبية. يمكنك تخصيص كل تفصيل لاحقاً.',
    galleryTemplatesTitle: 'قوالب {event}',
    galleryDeviceDesktop: 'كمبيوتر',
    galleryDeviceMobile: 'هاتف',
    galleryErrorLoading: 'تعذر تحميل القوالب.',
    galleryUseTemplateBtn: 'استخدم هذا القالب',
    galleryCreatingDraft: 'جارٍ تجهيز المسودة...',

    editorEditing: 'تعديل: {title}',
    editorNotFound: 'هذه المسودة غير موجودة.',
    editorLoadError: 'تعذر تحميل هذه المسودة.',
    editorStartNew: 'بدء دعوة جديدة',

    events: {
      wedding: {
        label: 'حفل زفاف',
        description: 'ادعُ الجميع إلى اليوم الكبير، من المراسم إلى حفل الاستقبال.',
      },
      engagement: {
        label: 'حفل خطوبة',
        description: 'أعلن عن الوعد واجمع الأحباب للاحتفال به.',
      },
      birthday: {
        label: 'عيد ميلاد',
        description: 'سنة جديدة من العمر تستحق الاحتفال بها.',
      },
      anniversary: {
        label: 'ذكرى سنوية',
        description: 'احتفل بسنوات من الحب والذكريات والمحطات الجميلة.',
      },
      'bride-to-be': {
        label: 'حفل العروس',
        description: 'حفل خاص ومميز للعروس وصديقاتها.',
      },
      'groom-to-be': {
        label: 'حفل العريس',
        description: 'احتفال لا يُنسى مع العريس وأصدقائه.',
      },
      'baby-shower': {
        label: 'استقبال المولود',
        description: 'استقبل المولود الجديد بالهدايا والألعاب والأمنيات الطيبة.',
      },
      'gender-reveal': {
        label: 'الكشف عن جنس المولود',
        description: 'وردي أم أزرق؟ اجمع العائلة والأصدقاء للكشف الكبير.',
      },
      'naming-ceremony': {
        label: 'حفل تسمية المولود',
        description: 'شارك اللحظة المميزة التي ينال فيها طفلك اسمه.',
      },
      housewarming: {
        label: 'مباركة المنزل الجديد',
        description: 'افتح أبواب منزلك الجديد للبركات والفرح.',
      },
      'religious-ceremony': {
        label: 'مناسبة دينية',
        description: 'ادعُ مجتمعك إلى صلاة أو لقاء ديني مبارك.',
      },
      graduation: {
        label: 'حفل تخرج',
        description: 'احتفل بالشهادة المستحقة وبداية المستقبل الواعد.',
      },
      retirement: {
        label: 'حفل تقاعد',
        description: 'كرّم مسيرة مهنية مميزة واحتفل بالفصل القادم.',
      },
      'corporate-event': {
        label: 'فعالية شركات',
        description: 'مؤتمرات وإطلاق منتجات وفعاليات للفرق مع جدول أعمال.',
      },
      'party-get-together': {
        label: 'حفلة وتجمع',
        description: 'أي سبب لجمع الجميع لقضاء وقت رائع.',
      },
    },
  },
};
