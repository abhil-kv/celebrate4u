// Text for the preview, submit and "your invitation is live" screens. Typed so a missing key in
// any language fails the typecheck. Device names and section names come from editorStrings.

import type { ChecklistCode, ChecklistGroup } from '@lets-celebrate/shared';
import type { SupportedLanguage } from './types';

export interface PublishStrings {
  backToEditing: string;
  loading: string;
  notFound: string;
  loadError: string;

  // Preview
  previewTitle: string;
  previewHint: string;
  previewFrameLabel: string; // {device}
  continueToSubmit: string;

  // Submit checklist
  submitTitle: string;
  submitIntro: string;
  summaryBlocking: string; // {count}
  summaryWarnings: string; // {count}
  summaryReady: string;
  mustFix: string;
  suggestion: string;
  fixIt: string;
  groups: Record<ChecklistGroup, string>;
  /** Messages per checklist code. Placeholders: {sectionType} {sample} {value} {ratio} {required}. */
  items: Record<ChecklistCode, string>;
  schemaProblem: string; // {message} {path}
  schemaGroup: string;
  submitBtn: string;
  updateBtn: string;
  submitting: string;
  submitBlockedHint: string;
  alreadyLive: string;
  submitFailed: string;
  serverRejected: string;

  // Success
  successTitle: string;
  successUpdatedTitle: string;
  successBody: string;
  successUpdatedBody: string;
  linkLabel: string;
  copyLink: string;
  copied: string;
  qrAlt: string;
  shareHeading: string;
  shareWhatsApp: string;
  shareEmail: string;
  shareInstagram: string;
  instagramHint: string;
  shareMessage: string; // {title} {url}
  emailSubject: string; // {title}
  editAgain: string;
  editAgainHint: string;
  goDashboard: string;
}

const en: PublishStrings = {
  backToEditing: 'Back to editing',
  loading: 'Loading your invitation...',
  notFound: 'We could not find this invitation draft.',
  loadError: 'Could not load your invitation. Please try again.',

  previewTitle: 'Preview',
  previewHint: 'This is how guests will see your invitation. Nothing here is clickable.',
  previewFrameLabel: '{device} preview of your invitation',
  continueToSubmit: 'Continue to submit',

  submitTitle: 'Review and submit',
  submitIntro:
    'We check your invitation before it gets its link. Fix everything marked “Must fix” to continue.',
  summaryBlocking: '{count} to fix before you can submit',
  summaryWarnings: '{count} suggestions',
  summaryReady: 'Everything looks good. You can submit.',
  mustFix: 'Must fix',
  suggestion: 'Suggestion',
  fixIt: 'Go to this item',
  groups: {
    details: 'Event details',
    photos: 'Photos',
    content: 'Content',
    readability: 'Readability',
  },
  items: {
    title: 'Add a title. It is used for link previews.',
    hosts: 'Add at least one host name.',
    date: 'Choose the event date.',
    venue: 'Add the venue name and address.',
    datePast: 'The event date is in the past.',
    altText: 'A photo in the {sectionType} section has no description (alt text).',
    placeholder: 'Replace the placeholder text “{sample}”.',
    sampleHosts: 'The host names are still the template sample ({value}).',
    sampleVenue: 'The venue is still the template sample ({value}).',
    sampleText: 'Sample text “{sample}” is still in your invitation.',
    contrast:
      'Text “{sample}” is hard to read here (contrast {ratio}:1, needs {required}:1).',
  },
  schemaProblem: '{message} ({path})',
  schemaGroup: 'Invalid data',
  submitBtn: 'Submit',
  updateBtn: 'Update invitation',
  submitting: 'Submitting...',
  submitBlockedHint: 'Fix the items marked “Must fix” to enable Submit.',
  alreadyLive:
    'This invitation is already live. Submitting again updates it and keeps the same link.',
  submitFailed: 'We could not submit your invitation. Please try again.',
  serverRejected: 'The server found problems with your invitation:',

  successTitle: 'Your invitation is live',
  successUpdatedTitle: 'Your invitation is updated',
  successBody: 'Share this link with your guests.',
  successUpdatedBody: 'Your guests keep using the same link.',
  linkLabel: 'Invitation link',
  copyLink: 'Copy link',
  copied: 'Link copied',
  qrAlt: 'QR code for your invitation link',
  shareHeading: 'Share',
  shareWhatsApp: 'WhatsApp',
  shareEmail: 'Email',
  shareInstagram: 'Instagram',
  instagramHint: 'Link copied. Paste it into your Instagram story, bio or message.',
  shareMessage: 'You are invited! {title} {url}',
  emailSubject: 'You are invited: {title}',
  editAgain: 'Edit again',
  editAgainHint: 'Your link stays the same.',
  goDashboard: 'Go to dashboard',
};

const hi: PublishStrings = {
  backToEditing: 'संपादन पर वापस',
  loading: 'आपका निमंत्रण लोड हो रहा है...',
  notFound: 'यह निमंत्रण ड्राफ़्ट नहीं मिला।',
  loadError: 'आपका निमंत्रण लोड नहीं हो सका। कृपया फिर कोशिश करें।',

  previewTitle: 'पूर्वावलोकन',
  previewHint: 'मेहमान आपका निमंत्रण ऐसे देखेंगे। यहाँ कुछ भी क्लिक करने योग्य नहीं है।',
  previewFrameLabel: 'आपके निमंत्रण का {device} पूर्वावलोकन',
  continueToSubmit: 'जमा करने के लिए आगे बढ़ें',

  submitTitle: 'जाँचें और जमा करें',
  submitIntro:
    'लिंक मिलने से पहले हम आपके निमंत्रण की जाँच करते हैं। आगे बढ़ने के लिए “ठीक करना ज़रूरी” वाली हर चीज़ ठीक करें।',
  summaryBlocking: 'जमा करने से पहले {count} चीज़ें ठीक करें',
  summaryWarnings: '{count} सुझाव',
  summaryReady: 'सब कुछ ठीक है। आप जमा कर सकते हैं।',
  mustFix: 'ठीक करना ज़रूरी',
  suggestion: 'सुझाव',
  fixIt: 'इस आइटम पर जाएँ',
  groups: {
    details: 'कार्यक्रम का विवरण',
    photos: 'फ़ोटो',
    content: 'सामग्री',
    readability: 'पठनीयता',
  },
  items: {
    title: 'शीर्षक जोड़ें। यह लिंक पूर्वावलोकन में दिखता है।',
    hosts: 'कम से कम एक मेज़बान का नाम जोड़ें।',
    date: 'कार्यक्रम की तारीख़ चुनें।',
    venue: 'स्थान का नाम और पता जोड़ें।',
    datePast: 'कार्यक्रम की तारीख़ बीत चुकी है।',
    altText: '{sectionType} सेक्शन की एक फ़ोटो का विवरण (alt टेक्स्ट) नहीं है।',
    placeholder: 'प्लेसहोल्डर टेक्स्ट “{sample}” बदलें।',
    sampleHosts: 'मेज़बानों के नाम अभी भी टेम्पलेट का नमूना हैं ({value})।',
    sampleVenue: 'स्थान अभी भी टेम्पलेट का नमूना है ({value})।',
    sampleText: 'नमूना टेक्स्ट “{sample}” अभी भी आपके निमंत्रण में है।',
    contrast:
      'टेक्स्ट “{sample}” यहाँ पढ़ना कठिन है (कंट्रास्ट {ratio}:1, चाहिए {required}:1)।',
  },
  schemaProblem: '{message} ({path})',
  schemaGroup: 'अमान्य डेटा',
  submitBtn: 'जमा करें',
  updateBtn: 'निमंत्रण अपडेट करें',
  submitting: 'जमा हो रहा है...',
  submitBlockedHint: 'जमा करना चालू करने के लिए “ठीक करना ज़रूरी” वाली चीज़ें ठीक करें।',
  alreadyLive:
    'यह निमंत्रण पहले से लाइव है। दोबारा जमा करने पर यह अपडेट होगा और लिंक वही रहेगा।',
  submitFailed: 'हम आपका निमंत्रण जमा नहीं कर सके। कृपया फिर कोशिश करें।',
  serverRejected: 'सर्वर को आपके निमंत्रण में ये समस्याएँ मिलीं:',

  successTitle: 'आपका निमंत्रण लाइव है',
  successUpdatedTitle: 'आपका निमंत्रण अपडेट हो गया',
  successBody: 'यह लिंक अपने मेहमानों के साथ साझा करें।',
  successUpdatedBody: 'आपके मेहमान वही लिंक इस्तेमाल करते रहेंगे।',
  linkLabel: 'निमंत्रण का लिंक',
  copyLink: 'लिंक कॉपी करें',
  copied: 'लिंक कॉपी हो गया',
  qrAlt: 'आपके निमंत्रण लिंक का QR कोड',
  shareHeading: 'साझा करें',
  shareWhatsApp: 'WhatsApp',
  shareEmail: 'ईमेल',
  shareInstagram: 'Instagram',
  instagramHint:
    'लिंक कॉपी हो गया। इसे अपनी Instagram स्टोरी, बायो या मैसेज में चिपकाएँ।',
  shareMessage: 'आप आमंत्रित हैं! {title} {url}',
  emailSubject: 'आप आमंत्रित हैं: {title}',
  editAgain: 'फिर से संपादित करें',
  editAgainHint: 'आपका लिंक वही रहेगा।',
  goDashboard: 'डैशबोर्ड पर जाएँ',
};

const de: PublishStrings = {
  backToEditing: 'Zurück zum Bearbeiten',
  loading: 'Einladung wird geladen...',
  notFound: 'Dieser Einladungsentwurf wurde nicht gefunden.',
  loadError: 'Die Einladung konnte nicht geladen werden. Bitte versuche es erneut.',

  previewTitle: 'Vorschau',
  previewHint:
    'So sehen deine Gäste die Einladung. Nichts auf dieser Seite ist anklickbar.',
  previewFrameLabel: '{device}-Vorschau deiner Einladung',
  continueToSubmit: 'Weiter zum Absenden',

  submitTitle: 'Prüfen und absenden',
  submitIntro:
    'Wir prüfen deine Einladung, bevor sie ihren Link bekommt. Behebe alles, was mit „Muss behoben werden“ markiert ist.',
  summaryBlocking: '{count} Punkte vor dem Absenden beheben',
  summaryWarnings: '{count} Vorschläge',
  summaryReady: 'Alles sieht gut aus. Du kannst absenden.',
  mustFix: 'Muss behoben werden',
  suggestion: 'Vorschlag',
  fixIt: 'Zu diesem Punkt',
  groups: {
    details: 'Eventdetails',
    photos: 'Fotos',
    content: 'Inhalt',
    readability: 'Lesbarkeit',
  },
  items: {
    title: 'Füge einen Titel hinzu. Er wird in Linkvorschauen verwendet.',
    hosts: 'Füge mindestens einen Gastgebernamen hinzu.',
    date: 'Wähle das Datum der Veranstaltung.',
    venue: 'Füge Namen und Adresse des Veranstaltungsorts hinzu.',
    datePast: 'Das Datum der Veranstaltung liegt in der Vergangenheit.',
    altText: 'Ein Foto im Abschnitt „{sectionType}“ hat keine Beschreibung (Alt-Text).',
    placeholder: 'Ersetze den Platzhaltertext „{sample}“.',
    sampleHosts: 'Die Gastgebernamen sind noch das Vorlagenbeispiel ({value}).',
    sampleVenue: 'Der Ort ist noch das Vorlagenbeispiel ({value}).',
    sampleText: 'Der Beispieltext „{sample}“ steht noch in deiner Einladung.',
    contrast:
      'Der Text „{sample}“ ist hier schwer lesbar (Kontrast {ratio}:1, nötig {required}:1).',
  },
  schemaProblem: '{message} ({path})',
  schemaGroup: 'Ungültige Daten',
  submitBtn: 'Absenden',
  updateBtn: 'Einladung aktualisieren',
  submitting: 'Wird abgesendet...',
  submitBlockedHint:
    'Behebe die mit „Muss behoben werden“ markierten Punkte, um Absenden zu aktivieren.',
  alreadyLive:
    'Diese Einladung ist bereits online. Erneutes Absenden aktualisiert sie, der Link bleibt gleich.',
  submitFailed: 'Die Einladung konnte nicht abgesendet werden. Bitte versuche es erneut.',
  serverRejected: 'Der Server hat Probleme mit deiner Einladung gefunden:',

  successTitle: 'Deine Einladung ist online',
  successUpdatedTitle: 'Deine Einladung wurde aktualisiert',
  successBody: 'Teile diesen Link mit deinen Gästen.',
  successUpdatedBody: 'Deine Gäste verwenden weiterhin denselben Link.',
  linkLabel: 'Einladungslink',
  copyLink: 'Link kopieren',
  copied: 'Link kopiert',
  qrAlt: 'QR-Code für deinen Einladungslink',
  shareHeading: 'Teilen',
  shareWhatsApp: 'WhatsApp',
  shareEmail: 'E-Mail',
  shareInstagram: 'Instagram',
  instagramHint:
    'Link kopiert. Füge ihn in deine Instagram-Story, Bio oder Nachricht ein.',
  shareMessage: 'Du bist eingeladen! {title} {url}',
  emailSubject: 'Du bist eingeladen: {title}',
  editAgain: 'Erneut bearbeiten',
  editAgainHint: 'Dein Link bleibt gleich.',
  goDashboard: 'Zum Dashboard',
};

const es: PublishStrings = {
  backToEditing: 'Volver a editar',
  loading: 'Cargando tu invitación...',
  notFound: 'No encontramos este borrador de invitación.',
  loadError: 'No se pudo cargar tu invitación. Inténtalo de nuevo.',

  previewTitle: 'Vista previa',
  previewHint: 'Así verán tu invitación los invitados. Nada aquí se puede pulsar.',
  previewFrameLabel: 'Vista previa de tu invitación en {device}',
  continueToSubmit: 'Continuar para enviar',

  submitTitle: 'Revisar y enviar',
  submitIntro:
    'Revisamos tu invitación antes de darle su enlace. Corrige todo lo marcado como “Debe corregirse” para continuar.',
  summaryBlocking: '{count} por corregir antes de enviar',
  summaryWarnings: '{count} sugerencias',
  summaryReady: 'Todo se ve bien. Puedes enviar.',
  mustFix: 'Debe corregirse',
  suggestion: 'Sugerencia',
  fixIt: 'Ir a este elemento',
  groups: {
    details: 'Detalles del evento',
    photos: 'Fotos',
    content: 'Contenido',
    readability: 'Legibilidad',
  },
  items: {
    title: 'Añade un título. Se usa en las vistas previas del enlace.',
    hosts: 'Añade al menos un nombre de anfitrión.',
    date: 'Elige la fecha del evento.',
    venue: 'Añade el nombre y la dirección del lugar.',
    datePast: 'La fecha del evento ya pasó.',
    altText:
      'Una foto de la sección “{sectionType}” no tiene descripción (texto alternativo).',
    placeholder: 'Sustituye el texto de ejemplo “{sample}”.',
    sampleHosts:
      'Los nombres de los anfitriones siguen siendo el ejemplo de la plantilla ({value}).',
    sampleVenue: 'El lugar sigue siendo el ejemplo de la plantilla ({value}).',
    sampleText: 'El texto de ejemplo “{sample}” sigue en tu invitación.',
    contrast:
      'El texto “{sample}” se lee mal aquí (contraste {ratio}:1, se necesita {required}:1).',
  },
  schemaProblem: '{message} ({path})',
  schemaGroup: 'Datos no válidos',
  submitBtn: 'Enviar',
  updateBtn: 'Actualizar invitación',
  submitting: 'Enviando...',
  submitBlockedHint: 'Corrige lo marcado como “Debe corregirse” para activar Enviar.',
  alreadyLive:
    'Esta invitación ya está publicada. Enviarla de nuevo la actualiza y mantiene el mismo enlace.',
  submitFailed: 'No pudimos enviar tu invitación. Inténtalo de nuevo.',
  serverRejected: 'El servidor encontró problemas en tu invitación:',

  successTitle: 'Tu invitación está publicada',
  successUpdatedTitle: 'Tu invitación se actualizó',
  successBody: 'Comparte este enlace con tus invitados.',
  successUpdatedBody: 'Tus invitados siguen usando el mismo enlace.',
  linkLabel: 'Enlace de la invitación',
  copyLink: 'Copiar enlace',
  copied: 'Enlace copiado',
  qrAlt: 'Código QR del enlace de tu invitación',
  shareHeading: 'Compartir',
  shareWhatsApp: 'WhatsApp',
  shareEmail: 'Correo',
  shareInstagram: 'Instagram',
  instagramHint:
    'Enlace copiado. Pégalo en tu historia, biografía o mensaje de Instagram.',
  shareMessage: '¡Estás invitado! {title} {url}',
  emailSubject: 'Estás invitado: {title}',
  editAgain: 'Editar de nuevo',
  editAgainHint: 'Tu enlace sigue siendo el mismo.',
  goDashboard: 'Ir al panel',
};

const it: PublishStrings = {
  backToEditing: 'Torna alla modifica',
  loading: 'Caricamento dell’invito...',
  notFound: 'Non abbiamo trovato questa bozza di invito.',
  loadError: 'Impossibile caricare l’invito. Riprova.',

  previewTitle: 'Anteprima',
  previewHint: 'Ecco come gli ospiti vedranno l’invito. Qui nulla è cliccabile.',
  previewFrameLabel: 'Anteprima {device} del tuo invito',
  continueToSubmit: 'Continua con l’invio',

  submitTitle: 'Controlla e invia',
  submitIntro:
    'Controlliamo l’invito prima di assegnargli il link. Correggi tutto ciò che è segnato “Da correggere” per continuare.',
  summaryBlocking: '{count} da correggere prima di inviare',
  summaryWarnings: '{count} suggerimenti',
  summaryReady: 'Tutto a posto. Puoi inviare.',
  mustFix: 'Da correggere',
  suggestion: 'Suggerimento',
  fixIt: 'Vai a questo elemento',
  groups: {
    details: 'Dettagli dell’evento',
    photos: 'Foto',
    content: 'Contenuto',
    readability: 'Leggibilità',
  },
  items: {
    title: 'Aggiungi un titolo. Viene usato nelle anteprime del link.',
    hosts: 'Aggiungi almeno il nome di un organizzatore.',
    date: 'Scegli la data dell’evento.',
    venue: 'Aggiungi nome e indirizzo del luogo.',
    datePast: 'La data dell’evento è già passata.',
    altText:
      'Una foto nella sezione “{sectionType}” non ha descrizione (testo alternativo).',
    placeholder: 'Sostituisci il testo segnaposto “{sample}”.',
    sampleHosts:
      'I nomi degli organizzatori sono ancora quelli di esempio del modello ({value}).',
    sampleVenue: 'Il luogo è ancora quello di esempio del modello ({value}).',
    sampleText: 'Il testo di esempio “{sample}” è ancora nel tuo invito.',
    contrast:
      'Il testo “{sample}” è poco leggibile qui (contrasto {ratio}:1, richiesto {required}:1).',
  },
  schemaProblem: '{message} ({path})',
  schemaGroup: 'Dati non validi',
  submitBtn: 'Invia',
  updateBtn: 'Aggiorna invito',
  submitting: 'Invio in corso...',
  submitBlockedHint: 'Correggi gli elementi “Da correggere” per attivare Invia.',
  alreadyLive:
    'Questo invito è già online. Inviarlo di nuovo lo aggiorna e mantiene lo stesso link.',
  submitFailed: 'Non siamo riusciti a inviare l’invito. Riprova.',
  serverRejected: 'Il server ha trovato dei problemi nel tuo invito:',

  successTitle: 'Il tuo invito è online',
  successUpdatedTitle: 'Il tuo invito è aggiornato',
  successBody: 'Condividi questo link con i tuoi ospiti.',
  successUpdatedBody: 'I tuoi ospiti continuano a usare lo stesso link.',
  linkLabel: 'Link dell’invito',
  copyLink: 'Copia link',
  copied: 'Link copiato',
  qrAlt: 'Codice QR del link del tuo invito',
  shareHeading: 'Condividi',
  shareWhatsApp: 'WhatsApp',
  shareEmail: 'Email',
  shareInstagram: 'Instagram',
  instagramHint:
    'Link copiato. Incollalo nella tua storia, nella bio o in un messaggio su Instagram.',
  shareMessage: 'Sei invitato! {title} {url}',
  emailSubject: 'Sei invitato: {title}',
  editAgain: 'Modifica di nuovo',
  editAgainHint: 'Il tuo link resta lo stesso.',
  goDashboard: 'Vai alla dashboard',
};

const ar: PublishStrings = {
  backToEditing: 'العودة إلى التحرير',
  loading: 'جارٍ تحميل دعوتك...',
  notFound: 'لم نعثر على مسودة الدعوة هذه.',
  loadError: 'تعذر تحميل دعوتك. حاول مرة أخرى.',

  previewTitle: 'معاينة',
  previewHint: 'هكذا سيرى الضيوف دعوتك. لا يمكن النقر على أي شيء هنا.',
  previewFrameLabel: 'معاينة دعوتك على {device}',
  continueToSubmit: 'المتابعة إلى الإرسال',

  submitTitle: 'المراجعة والإرسال',
  submitIntro:
    'نفحص دعوتك قبل أن تحصل على رابطها. أصلح كل ما هو معلّم بعبارة «يجب إصلاحه» للمتابعة.',
  summaryBlocking: '{count} عناصر يجب إصلاحها قبل الإرسال',
  summaryWarnings: '{count} اقتراحات',
  summaryReady: 'كل شيء يبدو جيدًا. يمكنك الإرسال.',
  mustFix: 'يجب إصلاحه',
  suggestion: 'اقتراح',
  fixIt: 'انتقل إلى هذا العنصر',
  groups: {
    details: 'تفاصيل المناسبة',
    photos: 'الصور',
    content: 'المحتوى',
    readability: 'سهولة القراءة',
  },
  items: {
    title: 'أضف عنوانًا. يُستخدم في معاينات الرابط.',
    hosts: 'أضف اسم مضيف واحد على الأقل.',
    date: 'اختر تاريخ المناسبة.',
    venue: 'أضف اسم المكان وعنوانه.',
    datePast: 'تاريخ المناسبة في الماضي.',
    altText: 'إحدى الصور في قسم «{sectionType}» بلا وصف (نص بديل).',
    placeholder: 'استبدل النص النموذجي «{sample}».',
    sampleHosts: 'أسماء المضيفين ما زالت من نموذج القالب ({value}).',
    sampleVenue: 'المكان ما زال من نموذج القالب ({value}).',
    sampleText: 'النص النموذجي «{sample}» ما زال في دعوتك.',
    contrast: 'يصعب قراءة النص «{sample}» هنا (التباين {ratio}:1، المطلوب {required}:1).',
  },
  schemaProblem: '{message} ({path})',
  schemaGroup: 'بيانات غير صالحة',
  submitBtn: 'إرسال',
  updateBtn: 'تحديث الدعوة',
  submitting: 'جارٍ الإرسال...',
  submitBlockedHint: 'أصلح العناصر المعلّمة «يجب إصلاحه» لتفعيل الإرسال.',
  alreadyLive: 'هذه الدعوة منشورة بالفعل. إعادة الإرسال تحدّثها وتبقي الرابط نفسه.',
  submitFailed: 'تعذر إرسال دعوتك. حاول مرة أخرى.',
  serverRejected: 'وجد الخادم مشكلات في دعوتك:',

  successTitle: 'دعوتك منشورة',
  successUpdatedTitle: 'تم تحديث دعوتك',
  successBody: 'شارك هذا الرابط مع ضيوفك.',
  successUpdatedBody: 'سيستمر ضيوفك في استخدام الرابط نفسه.',
  linkLabel: 'رابط الدعوة',
  copyLink: 'نسخ الرابط',
  copied: 'تم نسخ الرابط',
  qrAlt: 'رمز QR لرابط دعوتك',
  shareHeading: 'مشاركة',
  shareWhatsApp: 'واتساب',
  shareEmail: 'البريد الإلكتروني',
  shareInstagram: 'إنستغرام',
  instagramHint: 'تم نسخ الرابط. الصقه في قصتك أو سيرتك الذاتية أو رسالتك على إنستغرام.',
  shareMessage: 'أنت مدعو! {title} {url}',
  emailSubject: 'أنت مدعو: {title}',
  editAgain: 'التحرير مرة أخرى',
  editAgainHint: 'سيبقى رابطك كما هو.',
  goDashboard: 'الذهاب إلى لوحة التحكم',
};

export const publishStrings: Record<SupportedLanguage, PublishStrings> = {
  en,
  hi,
  de,
  es,
  it,
  ar,
};
