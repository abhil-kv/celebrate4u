// Text for the email-verification, set-password, forgot/reset-password and "check your
// inbox" screens. Typed so a missing key in any language fails the typecheck.

import type { SupportedLanguage } from './types';

export interface AuthStrings {
  // Check your inbox
  inboxTitle: string;
  inboxBody: string; // {email}
  inboxExpiry: string; // {minutes}
  inboxNoEmail: string;
  inboxResendPrompt: string;
  inboxResendBtn: string;
  inboxResent: string;
  inboxStartOver: string;

  // Verify email
  verifyTitle: string;
  verifyLoading: string;
  verifyFailedTitle: string;
  verifyFailedBody: string;
  verifyRestart: string;

  // Set password
  setPasswordTitle: string;
  setPasswordIntro: string;
  setPasswordSubmit: string;
  setPasswordMissingToken: string;
  setPasswordErrorGeneric: string;

  // Forgot password
  forgotLink: string;
  forgotTitle: string;
  forgotIntro: string;
  forgotSubmit: string;
  forgotSent: string;
  forgotBackToLogin: string;
  forgotErrorGeneric: string;

  // Reset password
  resetTitle: string;
  resetSubmit: string;
  resetMissingToken: string;
  resetRequestNew: string;
  resetDone: string;
  resetErrorGeneric: string;

  // Google sign-in
  orDivider: string;
  googleErrorServer: string;
  googleErrorNetwork: string;
}

const en: AuthStrings = {
  inboxTitle: 'Check your inbox',
  inboxBody: "We've sent a verification link to {email}.",
  inboxExpiry: 'The verification link is valid for {minutes} minutes.',
  inboxNoEmail: "Didn't receive the email?",
  inboxResendPrompt: 'Check your spam folder, or',
  inboxResendBtn: 'Resend verification email',
  inboxResent: 'If the registration can be continued, a new email is on its way.',
  inboxStartOver: 'Use a different email address',

  verifyTitle: 'Verifying your email',
  verifyLoading: 'Verifying your email address…',
  verifyFailedTitle: 'This link did not work',
  verifyFailedBody: 'The verification link is invalid, has expired, or was already used.',
  verifyRestart: 'Start again',

  setPasswordTitle: 'Create your password',
  setPasswordIntro:
    'Your email is verified. Choose a password to finish creating your account.',
  setPasswordSubmit: 'Create account',
  setPasswordMissingToken:
    'Your verification session has ended. Please verify your email again.',
  setPasswordErrorGeneric: 'Unable to create your account. Try again.',

  forgotLink: 'Forgot password?',
  forgotTitle: 'Reset your password',
  forgotIntro: "Enter your email and we'll send you a link to choose a new password.",
  forgotSubmit: 'Send reset link',
  forgotSent: 'If an account exists for this email, a password reset link is on its way.',
  forgotBackToLogin: 'Back to log in',
  forgotErrorGeneric: 'Unable to send the reset link. Try again.',

  resetTitle: 'Choose a new password',
  resetSubmit: 'Update password',
  resetMissingToken: 'This reset link is missing or incomplete.',
  resetRequestNew: 'Request a new link',
  resetDone: 'Password updated. Please log in with your new password.',
  resetErrorGeneric: 'Unable to reset your password. The link may have expired.',

  orDivider: 'OR',
  googleErrorServer: 'Something went wrong. Please try again later.',
  googleErrorNetwork: 'Unable to connect. Please try again.',
};

const hi: AuthStrings = {
  inboxTitle: 'अपना इनबॉक्स देखें',
  inboxBody: 'हमने {email} पर एक सत्यापन लिंक भेजा है।',
  inboxExpiry: 'सत्यापन लिंक {minutes} मिनट तक मान्य है।',
  inboxNoEmail: 'ईमेल नहीं मिला?',
  inboxResendPrompt: 'अपना स्पैम फ़ोल्डर देखें, या',
  inboxResendBtn: 'सत्यापन ईमेल दोबारा भेजें',
  inboxResent: 'यदि पंजीकरण जारी रखा जा सकता है, तो नया ईमेल भेजा जा रहा है।',
  inboxStartOver: 'दूसरा ईमेल पता उपयोग करें',

  verifyTitle: 'आपका ईमेल सत्यापित हो रहा है',
  verifyLoading: 'आपका ईमेल पता सत्यापित किया जा रहा है…',
  verifyFailedTitle: 'यह लिंक काम नहीं किया',
  verifyFailedBody:
    'सत्यापन लिंक अमान्य है, समाप्त हो चुका है या पहले ही उपयोग हो चुका है।',
  verifyRestart: 'फिर से शुरू करें',

  setPasswordTitle: 'अपना पासवर्ड बनाएं',
  setPasswordIntro: 'आपका ईमेल सत्यापित हो गया है। खाता बनाने के लिए पासवर्ड चुनें।',
  setPasswordSubmit: 'खाता बनाएं',
  setPasswordMissingToken:
    'आपका सत्यापन सत्र समाप्त हो गया है। कृपया ईमेल दोबारा सत्यापित करें।',
  setPasswordErrorGeneric: 'खाता बनाने में असमर्थ। कृपया पुनः प्रयास करें।',

  forgotLink: 'पासवर्ड भूल गए?',
  forgotTitle: 'अपना पासवर्ड रीसेट करें',
  forgotIntro: 'अपना ईमेल दर्ज करें, हम नया पासवर्ड चुनने का लिंक भेजेंगे।',
  forgotSubmit: 'रीसेट लिंक भेजें',
  forgotSent: 'यदि इस ईमेल का कोई खाता है, तो पासवर्ड रीसेट लिंक भेजा जा रहा है।',
  forgotBackToLogin: 'लॉग इन पर वापस जाएं',
  forgotErrorGeneric: 'रीसेट लिंक भेजने में असमर्थ। कृपया पुनः प्रयास करें।',

  resetTitle: 'नया पासवर्ड चुनें',
  resetSubmit: 'पासवर्ड अपडेट करें',
  resetMissingToken: 'यह रीसेट लिंक अधूरा है या मौजूद नहीं है।',
  resetRequestNew: 'नया लिंक मांगें',
  resetDone: 'पासवर्ड अपडेट हो गया। कृपया नए पासवर्ड से लॉग इन करें।',
  resetErrorGeneric: 'पासवर्ड रीसेट करने में असमर्थ। लिंक समाप्त हो सकता है।',

  orDivider: 'या',
  googleErrorServer: 'कुछ गलत हो गया। कृपया बाद में पुनः प्रयास करें।',
  googleErrorNetwork: 'कनेक्ट करने में असमर्थ। कृपया पुनः प्रयास करें।',
};

const de: AuthStrings = {
  inboxTitle: 'Prüfen Sie Ihren Posteingang',
  inboxBody: 'Wir haben einen Bestätigungslink an {email} gesendet.',
  inboxExpiry: 'Der Bestätigungslink ist {minutes} Minuten gültig.',
  inboxNoEmail: 'Keine E-Mail erhalten?',
  inboxResendPrompt: 'Prüfen Sie Ihren Spam-Ordner oder',
  inboxResendBtn: 'Bestätigungs-E-Mail erneut senden',
  inboxResent:
    'Falls die Registrierung fortgesetzt werden kann, ist eine neue E-Mail unterwegs.',
  inboxStartOver: 'Andere E-Mail-Adresse verwenden',

  verifyTitle: 'E-Mail wird bestätigt',
  verifyLoading: 'Ihre E-Mail-Adresse wird bestätigt…',
  verifyFailedTitle: 'Dieser Link hat nicht funktioniert',
  verifyFailedBody:
    'Der Bestätigungslink ist ungültig, abgelaufen oder wurde bereits verwendet.',
  verifyRestart: 'Neu beginnen',

  setPasswordTitle: 'Passwort erstellen',
  setPasswordIntro:
    'Ihre E-Mail ist bestätigt. Wählen Sie ein Passwort, um Ihr Konto zu erstellen.',
  setPasswordSubmit: 'Konto erstellen',
  setPasswordMissingToken:
    'Ihre Bestätigungssitzung ist beendet. Bitte bestätigen Sie Ihre E-Mail erneut.',
  setPasswordErrorGeneric: 'Konto konnte nicht erstellt werden. Bitte erneut versuchen.',

  forgotLink: 'Passwort vergessen?',
  forgotTitle: 'Passwort zurücksetzen',
  forgotIntro:
    'Geben Sie Ihre E-Mail ein und wir senden Ihnen einen Link zum Festlegen eines neuen Passworts.',
  forgotSubmit: 'Link zum Zurücksetzen senden',
  forgotSent:
    'Falls für diese E-Mail ein Konto existiert, ist ein Link zum Zurücksetzen unterwegs.',
  forgotBackToLogin: 'Zurück zur Anmeldung',
  forgotErrorGeneric: 'Link konnte nicht gesendet werden. Bitte erneut versuchen.',

  resetTitle: 'Neues Passwort wählen',
  resetSubmit: 'Passwort aktualisieren',
  resetMissingToken: 'Dieser Link zum Zurücksetzen fehlt oder ist unvollständig.',
  resetRequestNew: 'Neuen Link anfordern',
  resetDone: 'Passwort aktualisiert. Bitte melden Sie sich mit dem neuen Passwort an.',
  resetErrorGeneric:
    'Passwort konnte nicht zurückgesetzt werden. Der Link ist möglicherweise abgelaufen.',

  orDivider: 'ODER',
  googleErrorServer: 'Etwas ist schiefgelaufen. Bitte versuchen Sie es später erneut.',
  googleErrorNetwork: 'Verbindung nicht möglich. Bitte erneut versuchen.',
};

const es: AuthStrings = {
  inboxTitle: 'Revisa tu bandeja de entrada',
  inboxBody: 'Hemos enviado un enlace de verificación a {email}.',
  inboxExpiry: 'El enlace de verificación es válido durante {minutes} minutos.',
  inboxNoEmail: '¿No recibiste el correo?',
  inboxResendPrompt: 'Revisa tu carpeta de spam o',
  inboxResendBtn: 'Reenviar correo de verificación',
  inboxResent: 'Si el registro puede continuar, un nuevo correo está en camino.',
  inboxStartOver: 'Usar otra dirección de correo',

  verifyTitle: 'Verificando tu correo',
  verifyLoading: 'Verificando tu dirección de correo…',
  verifyFailedTitle: 'Este enlace no funcionó',
  verifyFailedBody: 'El enlace de verificación no es válido, ha caducado o ya se usó.',
  verifyRestart: 'Empezar de nuevo',

  setPasswordTitle: 'Crea tu contraseña',
  setPasswordIntro:
    'Tu correo está verificado. Elige una contraseña para crear tu cuenta.',
  setPasswordSubmit: 'Crear cuenta',
  setPasswordMissingToken:
    'Tu sesión de verificación ha terminado. Verifica tu correo de nuevo.',
  setPasswordErrorGeneric: 'No se pudo crear tu cuenta. Inténtalo de nuevo.',

  forgotLink: '¿Olvidaste tu contraseña?',
  forgotTitle: 'Restablece tu contraseña',
  forgotIntro:
    'Introduce tu correo y te enviaremos un enlace para elegir una nueva contraseña.',
  forgotSubmit: 'Enviar enlace',
  forgotSent:
    'Si existe una cuenta para este correo, un enlace de restablecimiento está en camino.',
  forgotBackToLogin: 'Volver a iniciar sesión',
  forgotErrorGeneric: 'No se pudo enviar el enlace. Inténtalo de nuevo.',

  resetTitle: 'Elige una nueva contraseña',
  resetSubmit: 'Actualizar contraseña',
  resetMissingToken: 'Este enlace de restablecimiento falta o está incompleto.',
  resetRequestNew: 'Solicitar un nuevo enlace',
  resetDone: 'Contraseña actualizada. Inicia sesión con tu nueva contraseña.',
  resetErrorGeneric:
    'No se pudo restablecer la contraseña. El enlace puede haber caducado.',

  orDivider: 'O',
  googleErrorServer: 'Algo salió mal. Inténtalo de nuevo más tarde.',
  googleErrorNetwork: 'No se pudo conectar. Inténtalo de nuevo.',
};

const it: AuthStrings = {
  inboxTitle: 'Controlla la tua posta',
  inboxBody: 'Abbiamo inviato un link di verifica a {email}.',
  inboxExpiry: 'Il link di verifica è valido per {minutes} minuti.',
  inboxNoEmail: 'Non hai ricevuto l’email?',
  inboxResendPrompt: 'Controlla la cartella spam, oppure',
  inboxResendBtn: 'Invia di nuovo l’email di verifica',
  inboxResent: 'Se la registrazione può proseguire, una nuova email è in arrivo.',
  inboxStartOver: 'Usa un altro indirizzo email',

  verifyTitle: 'Verifica dell’email',
  verifyLoading: 'Verifica del tuo indirizzo email in corso…',
  verifyFailedTitle: 'Questo link non ha funzionato',
  verifyFailedBody: 'Il link di verifica non è valido, è scaduto o è già stato usato.',
  verifyRestart: 'Ricomincia',

  setPasswordTitle: 'Crea la tua password',
  setPasswordIntro:
    'La tua email è verificata. Scegli una password per creare l’account.',
  setPasswordSubmit: 'Crea account',
  setPasswordMissingToken:
    'La sessione di verifica è terminata. Verifica di nuovo l’email.',
  setPasswordErrorGeneric: 'Impossibile creare l’account. Riprova.',

  forgotLink: 'Password dimenticata?',
  forgotTitle: 'Reimposta la password',
  forgotIntro:
    'Inserisci la tua email e ti invieremo un link per scegliere una nuova password.',
  forgotSubmit: 'Invia link',
  forgotSent:
    'Se esiste un account per questa email, un link di reimpostazione è in arrivo.',
  forgotBackToLogin: 'Torna all’accesso',
  forgotErrorGeneric: 'Impossibile inviare il link. Riprova.',

  resetTitle: 'Scegli una nuova password',
  resetSubmit: 'Aggiorna password',
  resetMissingToken: 'Questo link di reimpostazione manca o è incompleto.',
  resetRequestNew: 'Richiedi un nuovo link',
  resetDone: 'Password aggiornata. Accedi con la nuova password.',
  resetErrorGeneric:
    'Impossibile reimpostare la password. Il link potrebbe essere scaduto.',

  orDivider: 'OPPURE',
  googleErrorServer: 'Qualcosa è andato storto. Riprova più tardi.',
  googleErrorNetwork: 'Impossibile connettersi. Riprova.',
};

const ar: AuthStrings = {
  inboxTitle: 'تحقق من بريدك الوارد',
  inboxBody: 'أرسلنا رابط التحقق إلى {email}.',
  inboxExpiry: 'رابط التحقق صالح لمدة {minutes} دقائق.',
  inboxNoEmail: 'لم يصلك البريد؟',
  inboxResendPrompt: 'تحقق من مجلد الرسائل غير المرغوب فيها، أو',
  inboxResendBtn: 'أعد إرسال بريد التحقق',
  inboxResent: 'إذا أمكن متابعة التسجيل، فهناك بريد جديد في الطريق.',
  inboxStartOver: 'استخدام عنوان بريد مختلف',

  verifyTitle: 'جارٍ التحقق من بريدك',
  verifyLoading: 'جارٍ التحقق من عنوان بريدك الإلكتروني…',
  verifyFailedTitle: 'لم يعمل هذا الرابط',
  verifyFailedBody: 'رابط التحقق غير صالح أو منتهي الصلاحية أو سبق استخدامه.',
  verifyRestart: 'ابدأ من جديد',

  setPasswordTitle: 'أنشئ كلمة المرور',
  setPasswordIntro: 'تم التحقق من بريدك. اختر كلمة مرور لإكمال إنشاء حسابك.',
  setPasswordSubmit: 'إنشاء الحساب',
  setPasswordMissingToken: 'انتهت جلسة التحقق. يرجى التحقق من بريدك مرة أخرى.',
  setPasswordErrorGeneric: 'تعذر إنشاء حسابك. يرجى المحاولة مرة أخرى.',

  forgotLink: 'نسيت كلمة المرور؟',
  forgotTitle: 'إعادة تعيين كلمة المرور',
  forgotIntro: 'أدخل بريدك وسنرسل إليك رابطًا لاختيار كلمة مرور جديدة.',
  forgotSubmit: 'إرسال رابط إعادة التعيين',
  forgotSent: 'إذا كان هناك حساب لهذا البريد، فرابط إعادة التعيين في الطريق.',
  forgotBackToLogin: 'العودة إلى تسجيل الدخول',
  forgotErrorGeneric: 'تعذر إرسال الرابط. يرجى المحاولة مرة أخرى.',

  resetTitle: 'اختر كلمة مرور جديدة',
  resetSubmit: 'تحديث كلمة المرور',
  resetMissingToken: 'رابط إعادة التعيين مفقود أو غير مكتمل.',
  resetRequestNew: 'اطلب رابطًا جديدًا',
  resetDone: 'تم تحديث كلمة المرور. يرجى تسجيل الدخول بكلمة المرور الجديدة.',
  resetErrorGeneric: 'تعذرت إعادة تعيين كلمة المرور. ربما انتهت صلاحية الرابط.',

  orDivider: 'أو',
  googleErrorServer: 'حدث خطأ ما. يرجى المحاولة لاحقًا.',
  googleErrorNetwork: 'تعذر الاتصال. يرجى المحاولة مرة أخرى.',
};

export const authStrings: Record<SupportedLanguage, AuthStrings> = {
  en,
  hi,
  de,
  es,
  it,
  ar,
};
