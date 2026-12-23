// Text shown on the public invitation page (/i/[hash]), chosen by the `?lang=` query param.
// Typed so a missing key in any language fails the typecheck. The invitation's own content
// (names, venue, template text) is authored by the host and is never translated here.

import type { SupportedLanguage } from './types';

export interface InviteStrings {
  // Envelope
  opening: string;
  skip: string;
  // Sections
  eventActions: string;
  countingDown: string;
  saveTheDate: string;
  venue: string;
  shareInvitation: string;
  // Countdown
  days: string;
  hours: string;
  mins: string;
  secs: string;
  /** Template with {days} {hours} {minutes} {seconds}. */
  remainingAria: string;
  eventPassed: string;
  // Buttons
  addToCalendar: string;
  copyLink: string;
  copied: string;
  email: string;
  // Music
  playMusic: string;
  pauseMusic: string;
  // Fallbacks / metadata
  invitation: string;
  youreInvited: string;
  specialInvitation: string;
  /** Template with {venue}. */
  joinUsAt: string;
  // Passcode gate
  privateTitle: string;
  privateHint: string;
  passcode: string;
  viewInvitation: string;
  checking: string;
  passcodeIncorrect: string;
  passcodeExpired: string;
  genericError: string;
  networkError: string;
  // Unavailable states
  expiredTitle: string;
  expiredBody: string;
  unavailableTitle: string;
  unavailableBody: string;
  loadError: string;
  // Navigation & Drawer
  menu: string;
  closeMenu: string;
  language: string;
  theme: string;
  themeLight: string;
  themeDark: string;
  navigation: string;
  backToTop: string;
}

const en: InviteStrings = {
  opening: 'Opening your invitation…',
  skip: 'Skip',
  eventActions: 'Event actions',
  countingDown: 'Counting down',
  saveTheDate: 'Save the date',
  venue: 'Venue',
  shareInvitation: 'Share this invitation',
  days: 'Days',
  hours: 'Hours',
  mins: 'Mins',
  secs: 'Secs',
  remainingAria:
    '{days} days, {hours} hours, {minutes} minutes, {seconds} seconds remaining',
  eventPassed: 'The event has already taken place.',
  addToCalendar: 'Add to Calendar (.ics)',
  copyLink: 'Copy link',
  copied: 'Copied!',
  email: 'Email',
  playMusic: 'Play music',
  pauseMusic: 'Pause music',
  invitation: 'Invitation',
  youreInvited: "You're Invited!",
  specialInvitation: "You've received a special invitation.",
  joinUsAt: 'Join us at {venue}',
  privateTitle: 'This invitation is private',
  privateHint: 'Enter the passcode shared by the host.',
  passcode: 'Passcode',
  viewInvitation: 'View Invitation',
  checking: 'Checking…',
  passcodeIncorrect: 'Incorrect passcode. Please try again.',
  passcodeExpired: 'This invitation has expired.',
  genericError: 'Something went wrong. Please try again.',
  networkError: 'Network error. Please check your connection and try again.',
  expiredTitle: 'This invitation has expired',
  expiredBody: 'The event date has passed and this invitation is no longer active.',
  unavailableTitle: 'This invitation is no longer available',
  unavailableBody:
    'The host may have taken this invitation offline. Contact them directly for details.',
  loadError: 'Something went wrong. Please try again later.',
  menu: 'Menu',
  closeMenu: 'Close menu',
  language: 'Language',
  theme: 'Theme',
  themeLight: 'Light',
  themeDark: 'Dark',
  navigation: 'Navigation',
  backToTop: 'Back to top',
};

const hi: InviteStrings = {
  opening: 'आपका निमंत्रण खुल रहा है…',
  skip: 'छोड़ें',
  eventActions: 'कार्यक्रम विकल्प',
  countingDown: 'उल्टी गिनती',
  saveTheDate: 'तारीख़ सहेजें',
  venue: 'स्थान',
  shareInvitation: 'यह निमंत्रण साझा करें',
  days: 'दिन',
  hours: 'घंटे',
  mins: 'मिनट',
  secs: 'सेकंड',
  remainingAria: '{days} दिन, {hours} घंटे, {minutes} मिनट, {seconds} सेकंड शेष',
  eventPassed: 'कार्यक्रम हो चुका है।',
  addToCalendar: 'कैलेंडर में जोड़ें (.ics)',
  copyLink: 'लिंक कॉपी करें',
  copied: 'कॉपी हो गया!',
  email: 'ईमेल',
  playMusic: 'संगीत चलाएँ',
  pauseMusic: 'संगीत रोकें',
  invitation: 'निमंत्रण',
  youreInvited: 'आप आमंत्रित हैं!',
  specialInvitation: 'आपको एक विशेष निमंत्रण मिला है।',
  joinUsAt: '{venue} पर हमारे साथ शामिल हों',
  privateTitle: 'यह निमंत्रण निजी है',
  privateHint: 'मेज़बान द्वारा साझा किया गया पासकोड दर्ज करें।',
  passcode: 'पासकोड',
  viewInvitation: 'निमंत्रण देखें',
  checking: 'जाँच हो रही है…',
  passcodeIncorrect: 'पासकोड गलत है। कृपया फिर कोशिश करें।',
  passcodeExpired: 'यह निमंत्रण समाप्त हो चुका है।',
  genericError: 'कुछ गड़बड़ हो गई। कृपया फिर कोशिश करें।',
  networkError: 'नेटवर्क त्रुटि। कृपया अपना कनेक्शन जाँचें और फिर कोशिश करें।',
  expiredTitle: 'यह निमंत्रण समाप्त हो चुका है',
  expiredBody: 'कार्यक्रम की तारीख़ बीत चुकी है और यह निमंत्रण अब सक्रिय नहीं है।',
  unavailableTitle: 'यह निमंत्रण अब उपलब्ध नहीं है',
  unavailableBody:
    'हो सकता है मेज़बान ने इस निमंत्रण को हटा लिया हो। जानकारी के लिए उनसे सीधे संपर्क करें।',
  loadError: 'कुछ गड़बड़ हो गई। कृपया बाद में फिर कोशिश करें।',
  menu: 'मेनू',
  closeMenu: 'मेनू बंद करें',
  language: 'भाषा',
  theme: 'थीम',
  themeLight: 'लाइट',
  themeDark: 'डार्क',
  navigation: 'नेविगेशन',
  backToTop: 'शीर्ष पर वापस जाएँ',
};

const de: InviteStrings = {
  opening: 'Ihre Einladung wird geöffnet…',
  skip: 'Überspringen',
  eventActions: 'Veranstaltungsaktionen',
  countingDown: 'Countdown',
  saveTheDate: 'Termin vormerken',
  venue: 'Veranstaltungsort',
  shareInvitation: 'Diese Einladung teilen',
  days: 'Tage',
  hours: 'Std.',
  mins: 'Min.',
  secs: 'Sek.',
  remainingAria:
    'Noch {days} Tage, {hours} Stunden, {minutes} Minuten, {seconds} Sekunden',
  eventPassed: 'Die Veranstaltung hat bereits stattgefunden.',
  addToCalendar: 'Zum Kalender hinzufügen (.ics)',
  copyLink: 'Link kopieren',
  copied: 'Kopiert!',
  email: 'E-Mail',
  playMusic: 'Musik abspielen',
  pauseMusic: 'Musik pausieren',
  invitation: 'Einladung',
  youreInvited: 'Sie sind eingeladen!',
  specialInvitation: 'Sie haben eine besondere Einladung erhalten.',
  joinUsAt: 'Feiern Sie mit uns: {venue}',
  privateTitle: 'Diese Einladung ist privat',
  privateHint: 'Geben Sie den Code ein, den die Gastgeber mit Ihnen geteilt haben.',
  passcode: 'Zugangscode',
  viewInvitation: 'Einladung ansehen',
  checking: 'Wird geprüft…',
  passcodeIncorrect: 'Falscher Zugangscode. Bitte versuchen Sie es erneut.',
  passcodeExpired: 'Diese Einladung ist abgelaufen.',
  genericError: 'Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.',
  networkError:
    'Netzwerkfehler. Bitte prüfen Sie Ihre Verbindung und versuchen Sie es erneut.',
  expiredTitle: 'Diese Einladung ist abgelaufen',
  expiredBody:
    'Das Veranstaltungsdatum ist vorbei und diese Einladung ist nicht mehr aktiv.',
  unavailableTitle: 'Diese Einladung ist nicht mehr verfügbar',
  unavailableBody:
    'Die Gastgeber haben diese Einladung möglicherweise offline genommen. Wenden Sie sich direkt an sie.',
  loadError: 'Etwas ist schiefgelaufen. Bitte versuchen Sie es später erneut.',
  menu: 'Menü',
  closeMenu: 'Menü schließen',
  language: 'Sprache',
  theme: 'Design',
  themeLight: 'Hell',
  themeDark: 'Dunkel',
  navigation: 'Navigation',
  backToTop: 'Nach oben',
};

const es: InviteStrings = {
  opening: 'Abriendo tu invitación…',
  skip: 'Omitir',
  eventActions: 'Acciones del evento',
  countingDown: 'Cuenta atrás',
  saveTheDate: 'Guarda la fecha',
  venue: 'Lugar',
  shareInvitation: 'Compartir esta invitación',
  days: 'Días',
  hours: 'Horas',
  mins: 'Min',
  secs: 'Seg',
  remainingAria:
    'Quedan {days} días, {hours} horas, {minutes} minutos y {seconds} segundos',
  eventPassed: 'El evento ya ha tenido lugar.',
  addToCalendar: 'Añadir al calendario (.ics)',
  copyLink: 'Copiar enlace',
  copied: '¡Copiado!',
  email: 'Correo',
  playMusic: 'Reproducir música',
  pauseMusic: 'Pausar música',
  invitation: 'Invitación',
  youreInvited: '¡Estás invitado!',
  specialInvitation: 'Has recibido una invitación especial.',
  joinUsAt: 'Acompáñanos en {venue}',
  privateTitle: 'Esta invitación es privada',
  privateHint: 'Introduce el código que compartió el anfitrión.',
  passcode: 'Código de acceso',
  viewInvitation: 'Ver invitación',
  checking: 'Comprobando…',
  passcodeIncorrect: 'Código incorrecto. Inténtalo de nuevo.',
  passcodeExpired: 'Esta invitación ha caducado.',
  genericError: 'Algo salió mal. Inténtalo de nuevo.',
  networkError: 'Error de red. Comprueba tu conexión e inténtalo de nuevo.',
  expiredTitle: 'Esta invitación ha caducado',
  expiredBody: 'La fecha del evento ya pasó y esta invitación ya no está activa.',
  unavailableTitle: 'Esta invitación ya no está disponible',
  unavailableBody:
    'Es posible que el anfitrión haya retirado esta invitación. Contáctalo directamente para más detalles.',
  loadError: 'Algo salió mal. Inténtalo de nuevo más tarde.',
  menu: 'Menú',
  closeMenu: 'Cerrar menú',
  language: 'Idioma',
  theme: 'Tema',
  themeLight: 'Claro',
  themeDark: 'Oscuro',
  navigation: 'Navegación',
  backToTop: 'Volver arriba',
};

const it: InviteStrings = {
  opening: 'Apertura del tuo invito…',
  skip: 'Salta',
  eventActions: "Azioni per l'evento",
  countingDown: 'Conto alla rovescia',
  saveTheDate: 'Segna la data',
  venue: 'Luogo',
  shareInvitation: 'Condividi questo invito',
  days: 'Giorni',
  hours: 'Ore',
  mins: 'Min',
  secs: 'Sec',
  remainingAria:
    'Mancano {days} giorni, {hours} ore, {minutes} minuti e {seconds} secondi',
  eventPassed: "L'evento si è già svolto.",
  addToCalendar: 'Aggiungi al calendario (.ics)',
  copyLink: 'Copia link',
  copied: 'Copiato!',
  email: 'E-mail',
  playMusic: 'Riproduci musica',
  pauseMusic: 'Metti in pausa la musica',
  invitation: 'Invito',
  youreInvited: 'Sei invitato!',
  specialInvitation: 'Hai ricevuto un invito speciale.',
  joinUsAt: 'Unisciti a noi: {venue}',
  privateTitle: 'Questo invito è privato',
  privateHint: "Inserisci il codice condiviso dall'organizzatore.",
  passcode: 'Codice di accesso',
  viewInvitation: "Visualizza l'invito",
  checking: 'Verifica in corso…',
  passcodeIncorrect: 'Codice errato. Riprova.',
  passcodeExpired: 'Questo invito è scaduto.',
  genericError: 'Qualcosa è andato storto. Riprova.',
  networkError: 'Errore di rete. Controlla la connessione e riprova.',
  expiredTitle: 'Questo invito è scaduto',
  expiredBody: "La data dell'evento è passata e questo invito non è più attivo.",
  unavailableTitle: 'Questo invito non è più disponibile',
  unavailableBody:
    "L'organizzatore potrebbe aver rimosso questo invito. Contattalo direttamente per i dettagli.",
  loadError: 'Qualcosa è andato storto. Riprova più tardi.',
  menu: 'Menu',
  closeMenu: 'Chiudi menu',
  language: 'Lingua',
  theme: 'Tema',
  themeLight: 'Chiaro',
  themeDark: 'Scuro',
  navigation: 'Navigazione',
  backToTop: 'Torna in cima',
};

const ar: InviteStrings = {
  opening: 'جارٍ فتح دعوتك…',
  skip: 'تخطي',
  eventActions: 'إجراءات المناسبة',
  countingDown: 'العدّ التنازلي',
  saveTheDate: 'احفظ الموعد',
  venue: 'المكان',
  shareInvitation: 'شارك هذه الدعوة',
  days: 'أيام',
  hours: 'ساعات',
  mins: 'دقائق',
  secs: 'ثوانٍ',
  remainingAria: 'متبقي {days} أيام و{hours} ساعات و{minutes} دقائق و{seconds} ثوانٍ',
  eventPassed: 'انتهت المناسبة بالفعل.',
  addToCalendar: 'إضافة إلى التقويم (.ics)',
  copyLink: 'نسخ الرابط',
  copied: 'تم النسخ!',
  email: 'البريد الإلكتروني',
  playMusic: 'تشغيل الموسيقى',
  pauseMusic: 'إيقاف الموسيقى مؤقتًا',
  invitation: 'دعوة',
  youreInvited: 'أنت مدعو!',
  specialInvitation: 'لقد تلقيت دعوة خاصة.',
  joinUsAt: 'انضم إلينا في {venue}',
  privateTitle: 'هذه الدعوة خاصة',
  privateHint: 'أدخل رمز الدخول الذي شاركه المضيف.',
  passcode: 'رمز الدخول',
  viewInvitation: 'عرض الدعوة',
  checking: 'جارٍ التحقق…',
  passcodeIncorrect: 'رمز الدخول غير صحيح. حاول مرة أخرى.',
  passcodeExpired: 'انتهت صلاحية هذه الدعوة.',
  genericError: 'حدث خطأ ما. حاول مرة أخرى.',
  networkError: 'خطأ في الشبكة. تحقق من اتصالك وحاول مرة أخرى.',
  expiredTitle: 'انتهت صلاحية هذه الدعوة',
  expiredBody: 'انقضى موعد المناسبة ولم تعد هذه الدعوة فعّالة.',
  unavailableTitle: 'لم تعد هذه الدعوة متاحة',
  unavailableBody: 'ربما أزال المضيف هذه الدعوة. تواصل معه مباشرة للحصول على التفاصيل.',
  loadError: 'حدث خطأ ما. حاول مرة أخرى لاحقًا.',
  menu: 'القائمة',
  closeMenu: 'إغلاق القائمة',
  language: 'اللغة',
  theme: 'المظهر',
  themeLight: 'فاتح',
  themeDark: 'داكن',
  navigation: 'التنقل',
  backToTop: 'العودة إلى الأعلى',
};

export const inviteStrings: Record<SupportedLanguage, InviteStrings> = {
  en,
  hi,
  de,
  es,
  it,
  ar,
};

export function formatInvite(
  template: string,
  params: Record<string, string | number>,
): string {
  return Object.entries(params).reduce(
    (out, [key, val]) => out.split(`{${key}}`).join(String(val)),
    template,
  );
}
