// Editor UI text, typed so a missing key in any language fails the typecheck.
// Kept apart from translations.ts because the editor is a large, separately loaded feature.

import type { SupportedLanguage } from './types';

export interface EditorStrings {
  // Top bar
  backToDashboard: string;
  undo: string;
  redo: string;
  preview: string;
  submit: string;
  resetDefaults: string;
  deviceDesktop: string;
  deviceTablet: string;
  deviceMobile: string;
  deviceGroup: string;
  zoomFit: string;
  zoomIn: string;
  zoomOut: string;
  zoomLevel: string; // {percent}

  // Save status
  statusSaved: string;
  statusSavedLocal: string;
  statusOffline: string;
  statusSaving: string;
  statusUnsaved: string;
  statusError: string;
  retry: string;

  // Conflicts and multi-tab warnings
  conflictTitle: string;
  conflictBody: string;
  conflictKeepLocal: string;
  conflictKeepCloud: string;
  multiTabWarning: string;

  // Reset dialog
  resetTitle: string;
  resetBody: string;
  resetConfirm: string;
  cancel: string;

  // Panels
  sectionsTitle: string;
  sectionHidden: string;
  sectionLocked: string;
  canvasLabel: string;
  tabSelection: string;
  tabTheme: string;
  tabEvent: string;
  loadingEditor: string;
  sectionTypes: Record<string, string>;
  elementKinds: Record<string, string>;

  // Selection panel
  noSelection: string;
  editHint: string;
  editOnCanvas: string;
  textLockedHint: string;
  textValue: string;
  fontFamily: string;
  fontSize: string;
  fontWeight: string;
  bold: string;
  italic: string;
  colour: string;
  alignment: string;
  alignLeft: string;
  alignCenter: string;
  alignRight: string;
  alignJustify: string;
  letterSpacing: string;
  lineHeight: string;
  uppercase: string;
  buttonLabel: string;
  iconChoice: string;
  iconFixed: string;
  sectionBackground: string;
  sectionBackgroundFixed: string;
  otherElementHint: string;
  elementToolbar: string;

  // Layout / drag-resize panel
  layoutPosition: string;
  layoutSize: string;
  layoutRotation: string;
  layoutZOrder: string;
  layoutBringForward: string;
  layoutSendBackward: string;
  layoutAlignTitle: string;
  layoutAlignLeft: string;
  layoutAlignHCenter: string;
  layoutAlignRight: string;
  layoutAlignTop: string;
  layoutAlignVCenter: string;
  layoutAlignBottom: string;
  layoutMobileOverride: string;
  layoutCopyDesktop: string;
  layoutCopyDesktopDone: string;
  layoutMoveLocked: string;
  layoutResizeLocked: string;
  layoutSizeLimit: string;
  posX: string;
  posY: string;
  posW: string;
  posH: string;

  // Sections panel actions
  sectionMoveUp: string;
  sectionMoveDown: string;
  sectionShowHide: string;
  sectionDuplicate: string;
  sectionDelete: string;
  sectionDeleteConfirm: string;
  sectionAddTitle: string;
  sectionAddButton: string;
  sectionMaxInstances: string;
  sectionLockedHint: string;

  // Colour field
  customColour: string;
  hexValue: string;
  hexInvalid: string;
  rangeHint: string; // {min} {max}
  fontNotSet: string;

  // Theme panel
  palettes: string;
  paletteTemplate: string;
  paletteNames: Record<string, string>;
  paletteColours: string;
  paletteKeys: Record<string, string>;
  themeFonts: string;
  fontHeading: string;
  fontBody: string;
  fontScript: string;
  textScale: string;
  cornerRadius: string;
  pattern: string;
  patternTypes: Record<string, string>;
  patternStrength: string;

  // Event panel
  eventBoundHint: string;
  eventTitle: string;
  eventTitleHelp: string;
  eventHosts: string;
  hostName: string;
  hostRole: string;
  addHost: string;
  remove: string;
  eventWhen: string;
  eventDate: string;
  eventTime: string;
  eventTimezone: string;
  eventVenue: string;
  venueName: string;
  venueAddress: string;
  venueMapUrl: string;
  mapUrlInvalid: string;
  eventSchedule: string;
  scheduleTitle: string;
  scheduleTime: string;
  scheduleLocation: string;
  addScheduleItem: string;
  eventRsvp: string;
  rsvpEnabled: string;
  rsvpDeadline: string;
  rsvpFields: Record<string, string>;

  // Notices (shown when the template refuses a change)
  notices: Record<string, string>;

  // Onboarding
  tourSkip: string;
  tourNext: string;
  tourDone: string;
  tourStep: string; // {current} {total}
  tour: { title: string; body: string }[];
}

const en: EditorStrings = {
  backToDashboard: 'Back to dashboard',
  undo: 'Undo',
  redo: 'Redo',
  preview: 'Preview',
  submit: 'Submit',
  resetDefaults: 'Reset to template defaults',
  deviceDesktop: 'Desktop',
  deviceTablet: 'Tablet',
  deviceMobile: 'Mobile',
  deviceGroup: 'Preview size',
  zoomFit: 'Fit',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  zoomLevel: 'Zoom {percent}%',

  statusSaved: 'Saved to cloud',
  statusSavedLocal: 'Saved locally',
  statusOffline: 'Offline, will sync',
  statusSaving: 'Saving...',
  statusUnsaved: 'Unsaved changes',
  statusError: 'Could not save',
  retry: 'Retry',

  conflictTitle: 'Conflicting edits found',
  conflictBody:
    'A different version of this draft was found in your browser cache from another session. Which version would you like to keep?',
  conflictKeepLocal: 'Keep browser version',
  conflictKeepCloud: 'Keep cloud version',
  multiTabWarning:
    'This draft is open in another tab. Edits in other tabs may overwrite each other.',

  resetTitle: 'Reset to template defaults?',
  resetBody:
    'Your text, colours and fonts are replaced with the template originals. You can undo this.',
  resetConfirm: 'Reset',
  cancel: 'Cancel',

  sectionsTitle: 'Sections',
  sectionHidden: 'Hidden',
  sectionLocked: 'Locked section',
  canvasLabel: 'Invitation canvas',
  tabSelection: 'Selection',
  tabTheme: 'Theme',
  tabEvent: 'Event details',
  loadingEditor: 'Loading editor...',
  sectionTypes: {
    hero: 'Hero',
    couple: 'Couple',
    story: 'Our story',
    eventDetails: 'Event details',
    countdown: 'Countdown',
    schedule: 'Schedule',
    gallery: 'Gallery',
    venue: 'Venue',
    familyList: 'Family',
    hostMessage: 'Host message',
    rsvp: 'RSVP',
    gifts: 'Gifts',
    video: 'Video',
    dressCode: 'Dress code',
    footer: 'Footer',
    custom: 'Custom',
  },
  elementKinds: {
    text: 'Text',
    image: 'Image',
    button: 'Button',
    divider: 'Divider',
    icon: 'Icon',
    map: 'Map',
    countdown: 'Countdown',
  },

  noSelection: 'Select an element or a section on the canvas to edit it.',
  editHint: 'Double-click text to type on the canvas.',
  editOnCanvas: 'Edit on canvas',
  textLockedHint: 'This text is fixed by the template.',
  textValue: 'Text',
  fontFamily: 'Font',
  fontSize: 'Size',
  fontWeight: 'Weight',
  bold: 'Bold',
  italic: 'Italic',
  colour: 'Colour',
  alignment: 'Alignment',
  alignLeft: 'Align left',
  alignCenter: 'Align centre',
  alignRight: 'Align right',
  alignJustify: 'Justify',
  letterSpacing: 'Letter spacing',
  lineHeight: 'Line height',
  uppercase: 'Uppercase',
  buttonLabel: 'Button label',
  iconChoice: 'Icon',
  iconFixed: 'This icon is fixed by the template.',
  sectionBackground: 'Background colour',
  sectionBackgroundFixed: 'This section uses an image or gradient background.',
  otherElementHint: 'Select an image or moveable element to see layout controls.',
  elementToolbar: 'Text formatting',

  layoutPosition: 'Position',
  layoutSize: 'Size',
  layoutRotation: 'Rotation',
  layoutZOrder: 'Layer order',
  layoutBringForward: 'Bring forward',
  layoutSendBackward: 'Send backward',
  layoutAlignTitle: 'Align',
  layoutAlignLeft: 'Align left',
  layoutAlignHCenter: 'Centre horizontally',
  layoutAlignRight: 'Align right',
  layoutAlignTop: 'Align top',
  layoutAlignVCenter: 'Centre vertically',
  layoutAlignBottom: 'Align bottom',
  layoutMobileOverride: 'Mobile override',
  layoutCopyDesktop: 'Copy desktop layout to mobile',
  layoutCopyDesktopDone: 'Desktop layout copied to mobile.',
  layoutMoveLocked: 'This element cannot be moved.',
  layoutResizeLocked: 'This element cannot be resized.',
  layoutSizeLimit: 'Size is outside the allowed range for this element.',
  posX: 'X',
  posY: 'Y',
  posW: 'W',
  posH: 'H',

  sectionMoveUp: 'Move up',
  sectionMoveDown: 'Move down',
  sectionShowHide: 'Show / hide',
  sectionDuplicate: 'Duplicate',
  sectionDelete: 'Delete section',
  sectionDeleteConfirm: 'Delete',
  sectionAddTitle: 'Add section',
  sectionAddButton: 'Add',
  sectionMaxInstances: 'This template only allows one of this section type.',
  sectionLockedHint: 'This section is required by the template and cannot be removed.',

  customColour: 'Custom colour',
  hexValue: 'Hex value',
  hexInvalid: 'Use a hex colour such as #C9A227',
  rangeHint: 'Enter a value between {min} and {max}',
  fontNotSet: 'Not set',

  palettes: 'Palettes',
  paletteTemplate: 'Template',
  paletteNames: {
    ivorySage: 'Ivory and sage',
    midnightGold: 'Midnight and gold',
    blushRose: 'Blush rose',
    oceanBreeze: 'Ocean breeze',
    forestNight: 'Forest night',
  },
  paletteColours: 'Colours',
  paletteKeys: {
    primary: 'Primary',
    secondary: 'Secondary',
    accent: 'Accent',
    background: 'Background',
    surface: 'Surface',
    text: 'Text',
    mutedText: 'Muted text',
  },
  themeFonts: 'Fonts',
  fontHeading: 'Heading',
  fontBody: 'Body',
  fontScript: 'Script',
  textScale: 'Text scale',
  cornerRadius: 'Corner radius',
  pattern: 'Background pattern',
  patternTypes: {
    none: 'None',
    floral: 'Floral',
    confetti: 'Confetti',
    paisley: 'Paisley',
    geometric: 'Geometric',
    damask: 'Damask',
    botanical: 'Botanical line art',
    dotgrid: 'Dot grid',
    starfield: 'Starfield',
    lattice: 'Lattice',
    stone: 'Stone',
    linen: 'Linen',
    weave: 'Woven cloth',
    stripes: 'Stripes',
    polka: 'Polka dots',
    chevron: 'Chevron',
    waves: 'Waves',
    scallop: 'Scallop',
    hearts: 'Hearts',
    stars: 'Stars',
    leaves: 'Leaves',
    grid: 'Grid',
    sparkle: 'Sparkle',
    artdeco: 'Art deco',
    rings: 'Rings',
    quatrefoil: 'Quatrefoil',
    zigzag: 'Zigzag',
    bubbles: 'Bubbles',
    crosses: 'Cross stitch',
  },
  patternStrength: 'Pattern strength',

  eventBoundHint: 'Names, dates and venue update everywhere they appear.',
  eventTitle: 'Invitation title',
  eventTitleHelp: 'Used for the browser tab and link previews.',
  eventHosts: 'Hosts',
  hostName: 'Name',
  hostRole: 'Role',
  addHost: 'Add host',
  remove: 'Remove',
  eventWhen: 'Date and time',
  eventDate: 'Date',
  eventTime: 'Time',
  eventTimezone: 'Time zone',
  eventVenue: 'Venue',
  venueName: 'Venue name',
  venueAddress: 'Address',
  venueMapUrl: 'Map link',
  mapUrlInvalid: 'Enter a link that starts with https://',
  eventSchedule: 'Schedule',
  scheduleTitle: 'Title',
  scheduleTime: 'When',
  scheduleLocation: 'Where',
  addScheduleItem: 'Add item',
  eventRsvp: 'RSVP',
  rsvpEnabled: 'Collect RSVPs',
  rsvpDeadline: 'Reply by',
  rsvpFields: {
    name: 'Name',
    email: 'Email',
    phone: 'Phone',
    attending: 'Attending',
    guests: 'Guest count',
    dietary: 'Dietary needs',
    message: 'Message',
  },

  notices: {
    textLocked: 'This text is fixed by the template.',
    fontNotAllowed: 'That font is not available in this template.',
    iconNotAllowed: 'That icon is not available for this spot.',
    scheduleFull: 'This template has no room for more schedule items.',
    invalid: 'That change would make the invitation invalid, so it was not applied.',
    notFound: 'That item no longer exists.',
    locked: 'This section is locked and cannot be changed.',
    maxInstances: 'You have reached the maximum number of this section type.',
    moveLocked: 'This element cannot be moved.',
    resizeLocked: 'This element cannot be resized.',
    sizeLimitViolation: 'That size is outside the allowed range.',
  },

  tourSkip: 'Skip tour',
  tourNext: 'Next',
  tourDone: 'Got it',
  tourStep: 'Step {current} of {total}',
  tour: [
    {
      title: 'Your sections',
      body: 'Every part of the invitation is listed here. Click one to jump to it.',
    },
    {
      title: 'Edit on the canvas',
      body: 'Click anything to select it. Double-click text to type straight onto the invitation.',
    },
    {
      title: 'Properties',
      body: 'Fonts, colours and event details live on the right. Names and dates update everywhere.',
    },
    {
      title: 'Undo anything',
      body: 'Use Undo and Redo (Ctrl or Cmd + Z) at the top. Your changes save automatically.',
    },
  ],
};

const hi: EditorStrings = {
  backToDashboard: 'डैशबोर्ड पर वापस',
  undo: 'पूर्ववत करें',
  redo: 'फिर से करें',
  preview: 'पूर्वावलोकन',
  submit: 'जमा करें',
  resetDefaults: 'टेम्पलेट के डिफ़ॉल्ट पर रीसेट करें',
  deviceDesktop: 'डेस्कटॉप',
  deviceTablet: 'टैबलेट',
  deviceMobile: 'मोबाइल',
  deviceGroup: 'पूर्वावलोकन आकार',
  zoomFit: 'फ़िट',
  zoomIn: 'ज़ूम इन',
  zoomOut: 'ज़ूम आउट',
  zoomLevel: 'ज़ूम {percent}%',

  statusSaved: 'क्लाउड में सहेजा गया',
  statusSavedLocal: 'स्थानीय रूप से सहेजा गया',
  statusOffline: 'ऑफ़लाइन, बाद में सिंक होगा',
  statusSaving: 'सहेजा जा रहा है...',
  statusUnsaved: 'बिना सहेजे बदलाव',
  statusError: 'सहेजा नहीं जा सका',
  retry: 'फिर कोशिश करें',

  conflictTitle: 'विरोधाभासी संपादन मिले',
  conflictBody:
    'आपके ब्राउज़र में इस ड्राफ्ट का एक अन्य संस्करण मिला। आप कौन सा संस्करण रखना चाहते हैं?',
  conflictKeepLocal: 'ब्राउज़र संस्करण रखें',
  conflictKeepCloud: 'क्लाउड संस्करण रखें',
  multiTabWarning: 'यह ड्राफ्ट किसी अन्य टैब में खुला है।',

  resetTitle: 'टेम्पलेट के डिफ़ॉल्ट पर रीसेट करें?',
  resetBody:
    'आपका टेक्स्ट, रंग और फ़ॉन्ट टेम्पलेट के मूल रूप से बदल दिए जाएँगे। आप इसे पूर्ववत कर सकते हैं।',
  resetConfirm: 'रीसेट करें',
  cancel: 'रद्द करें',

  sectionsTitle: 'सेक्शन',
  sectionHidden: 'छिपा हुआ',
  sectionLocked: 'लॉक किया हुआ सेक्शन',
  canvasLabel: 'निमंत्रण कैनवास',
  tabSelection: 'चयन',
  tabTheme: 'थीम',
  tabEvent: 'कार्यक्रम विवरण',
  loadingEditor: 'संपादक लोड हो रहा है...',
  sectionTypes: {
    hero: 'मुख्य',
    couple: 'जोड़ी',
    story: 'हमारी कहानी',
    eventDetails: 'कार्यक्रम विवरण',
    countdown: 'काउंटडाउन',
    schedule: 'कार्यक्रम सूची',
    gallery: 'गैलरी',
    venue: 'स्थान',
    familyList: 'परिवार',
    hostMessage: 'मेज़बान का संदेश',
    rsvp: 'आरएसवीपी',
    gifts: 'उपहार',
    video: 'वीडियो',
    dressCode: 'ड्रेस कोड',
    footer: 'फ़ुटर',
    custom: 'कस्टम',
  },
  elementKinds: {
    text: 'टेक्स्ट',
    image: 'चित्र',
    button: 'बटन',
    divider: 'विभाजक',
    icon: 'आइकन',
    map: 'नक्शा',
    countdown: 'काउंटडाउन',
  },

  noSelection: 'संपादित करने के लिए कैनवास पर कोई तत्व या सेक्शन चुनें।',
  editHint: 'कैनवास पर टाइप करने के लिए टेक्स्ट पर डबल-क्लिक करें।',
  editOnCanvas: 'कैनवास पर संपादित करें',
  textLockedHint: 'यह टेक्स्ट टेम्पलेट द्वारा तय है।',
  textValue: 'टेक्स्ट',
  fontFamily: 'फ़ॉन्ट',
  fontSize: 'आकार',
  fontWeight: 'मोटाई',
  bold: 'बोल्ड',
  italic: 'इटैलिक',
  colour: 'रंग',
  alignment: 'संरेखण',
  alignLeft: 'बाएँ संरेखित करें',
  alignCenter: 'बीच में संरेखित करें',
  alignRight: 'दाएँ संरेखित करें',
  alignJustify: 'दोनों ओर संरेखित करें',
  letterSpacing: 'अक्षर अंतराल',
  lineHeight: 'पंक्ति ऊँचाई',
  uppercase: 'बड़े अक्षर',
  buttonLabel: 'बटन का नाम',
  iconChoice: 'आइकन',
  iconFixed: 'यह आइकन टेम्पलेट द्वारा तय है।',
  sectionBackground: 'पृष्ठभूमि का रंग',
  sectionBackgroundFixed: 'इस सेक्शन में चित्र या ग्रेडिएंट पृष्ठभूमि है।',
  otherElementHint: 'लेआउट नियंत्रण देखने के लिए कोई तत्व चुनें।',
  elementToolbar: 'टेक्स्ट फ़ॉर्मैटिंग',

  layoutPosition: 'स्थान',
  layoutSize: 'आकार',
  layoutRotation: 'घुमाव',
  layoutZOrder: 'परत क्रम',
  layoutBringForward: 'आगे लाएँ',
  layoutSendBackward: 'पीछे भेजें',
  layoutAlignTitle: 'संरेखित करें',
  layoutAlignLeft: 'बाएँ संरेखित करें',
  layoutAlignHCenter: 'क्षैतिज केंद्र',
  layoutAlignRight: 'दाएँ संरेखित करें',
  layoutAlignTop: 'ऊपर संरेखित करें',
  layoutAlignVCenter: 'ऊर्ध्वाधर केंद्र',
  layoutAlignBottom: 'नीचे संरेखित करें',
  layoutMobileOverride: 'मोबाइल ओवरराइड',
  layoutCopyDesktop: 'डेस्कटॉप लेआउट मोबाइल पर कॉपी करें',
  layoutCopyDesktopDone: 'डेस्कटॉप लेआउट मोबाइल पर कॉपी किया गया।',
  layoutMoveLocked: 'इस तत्व को हिलाया नहीं जा सकता।',
  layoutResizeLocked: 'इस तत्व का आकार नहीं बदला जा सकता।',
  layoutSizeLimit: 'यह आकार अनुमत सीमा से बाहर है।',
  posX: 'X',
  posY: 'Y',
  posW: 'चौ',
  posH: 'ऊँ',

  sectionMoveUp: 'ऊपर जाएँ',
  sectionMoveDown: 'नीचे जाएँ',
  sectionShowHide: 'दिखाएँ / छुपाएँ',
  sectionDuplicate: 'डुप्लीकेट',
  sectionDelete: 'सेक्शन हटाएँ',
  sectionDeleteConfirm: 'हटाएँ',
  sectionAddTitle: 'सेक्शन जोड़ें',
  sectionAddButton: 'जोड़ें',
  sectionMaxInstances: 'टेम्पलेट इस प्रकार का केवल एक सेक्शन अनुमति देता है।',
  sectionLockedHint: 'यह सेक्शन टेम्पलेट द्वारा आवश्यक है और हटाया नहीं जा सकता।',

  customColour: 'अपना रंग',
  hexValue: 'हेक्स मान',
  hexInvalid: '#C9A227 जैसा हेक्स रंग उपयोग करें',
  rangeHint: '{min} और {max} के बीच कोई मान दर्ज करें',
  fontNotSet: 'सेट नहीं है',

  palettes: 'रंग-योजनाएँ',
  paletteTemplate: 'टेम्पलेट',
  paletteNames: {
    ivorySage: 'आइवरी और सेज',
    midnightGold: 'मिडनाइट और सुनहरा',
    blushRose: 'ब्लश रोज़',
    oceanBreeze: 'सागर की हवा',
    forestNight: 'वन की रात',
  },
  paletteColours: 'रंग',
  paletteKeys: {
    primary: 'मुख्य',
    secondary: 'द्वितीयक',
    accent: 'उभार',
    background: 'पृष्ठभूमि',
    surface: 'सतह',
    text: 'टेक्स्ट',
    mutedText: 'हल्का टेक्स्ट',
  },
  themeFonts: 'फ़ॉन्ट',
  fontHeading: 'शीर्षक',
  fontBody: 'मुख्य पाठ',
  fontScript: 'लिपि',
  textScale: 'टेक्स्ट पैमाना',
  cornerRadius: 'कोनों की गोलाई',
  pattern: 'पृष्ठभूमि पैटर्न',
  patternTypes: {
    none: 'कोई नहीं',
    floral: 'फूलों वाला',
    confetti: 'कॉन्फ़ेटी',
    paisley: 'पेस्ली',
    geometric: 'ज्यामितीय',
    damask: 'दमास्क',
    botanical: 'वानस्पतिक रेखाचित्र',
    dotgrid: 'बिंदु ग्रिड',
    starfield: 'तारों भरा आकाश',
    lattice: 'जालीदार',
    stone: 'पत्थर',
    linen: 'लिनन',
    weave: 'बुना कपड़ा',
  },
  patternStrength: 'पैटर्न की गहराई',

  eventBoundHint: 'नाम, तारीख़ें और स्थान जहाँ भी दिखते हैं, वहाँ अपने आप बदल जाते हैं।',
  eventTitle: 'निमंत्रण का शीर्षक',
  eventTitleHelp: 'ब्राउज़र टैब और लिंक पूर्वावलोकन में उपयोग होता है।',
  eventHosts: 'मेज़बान',
  hostName: 'नाम',
  hostRole: 'भूमिका',
  addHost: 'मेज़बान जोड़ें',
  remove: 'हटाएँ',
  eventWhen: 'तारीख़ और समय',
  eventDate: 'तारीख़',
  eventTime: 'समय',
  eventTimezone: 'समय क्षेत्र',
  eventVenue: 'स्थान',
  venueName: 'स्थान का नाम',
  venueAddress: 'पता',
  venueMapUrl: 'नक्शे का लिंक',
  mapUrlInvalid: 'https:// से शुरू होने वाला लिंक दर्ज करें',
  eventSchedule: 'कार्यक्रम सूची',
  scheduleTitle: 'शीर्षक',
  scheduleTime: 'कब',
  scheduleLocation: 'कहाँ',
  addScheduleItem: 'आइटम जोड़ें',
  eventRsvp: 'आरएसवीपी',
  rsvpEnabled: 'आरएसवीपी एकत्र करें',
  rsvpDeadline: 'उत्तर की अंतिम तिथि',
  rsvpFields: {
    name: 'नाम',
    email: 'ईमेल',
    phone: 'फ़ोन',
    attending: 'उपस्थिति',
    guests: 'मेहमानों की संख्या',
    dietary: 'खान-पान की ज़रूरतें',
    message: 'संदेश',
  },

  notices: {
    textLocked: 'यह टेक्स्ट टेम्पलेट द्वारा तय है।',
    fontNotAllowed: 'यह फ़ॉन्ट इस टेम्पलेट में उपलब्ध नहीं है।',
    iconNotAllowed: 'यह आइकन इस जगह के लिए उपलब्ध नहीं है।',
    scheduleFull: 'इस टेम्पलेट में कार्यक्रम सूची के और आइटम के लिए जगह नहीं है।',
    invalid: 'यह बदलाव निमंत्रण को अमान्य कर देता, इसलिए लागू नहीं किया गया।',
    notFound: 'वह आइटम अब मौजूद नहीं है।',
    locked: 'यह सेक्शन लॉक है और बदला नहीं जा सकता।',
    maxInstances: 'इस प्रकार के सेक्शन की अधिकतम संख्या पहुँच गई है।',
    moveLocked: 'इस तत्व को हिलाया नहीं जा सकता।',
    resizeLocked: 'इस तत्व का आकार नहीं बदला जा सकता।',
    sizeLimitViolation: 'वह आकार अनुमत सीमा से बाहर है।',
  },

  tourSkip: 'टूर छोड़ें',
  tourNext: 'आगे',
  tourDone: 'समझ गया',
  tourStep: 'चरण {current} / {total}',
  tour: [
    {
      title: 'आपके सेक्शन',
      body: 'निमंत्रण का हर हिस्सा यहाँ सूचीबद्ध है। वहाँ पहुँचने के लिए किसी एक पर क्लिक करें।',
    },
    {
      title: 'कैनवास पर संपादन',
      body: 'चुनने के लिए किसी भी चीज़ पर क्लिक करें। निमंत्रण पर सीधे टाइप करने के लिए टेक्स्ट पर डबल-क्लिक करें।',
    },
    {
      title: 'गुण',
      body: 'फ़ॉन्ट, रंग और कार्यक्रम विवरण दाईं ओर हैं। नाम और तारीख़ें हर जगह अपने आप बदलती हैं।',
    },
    {
      title: 'कुछ भी पूर्ववत करें',
      body: 'ऊपर पूर्ववत और फिर से करें (Ctrl या Cmd + Z) का उपयोग करें। आपके बदलाव अपने आप सहेजे जाते हैं।',
    },
  ],
};

const de: EditorStrings = {
  backToDashboard: 'Zurück zum Dashboard',
  undo: 'Rückgängig',
  redo: 'Wiederholen',
  preview: 'Vorschau',
  submit: 'Absenden',
  resetDefaults: 'Auf Vorlagenstandard zurücksetzen',
  deviceDesktop: 'Desktop',
  deviceTablet: 'Tablet',
  deviceMobile: 'Mobil',
  deviceGroup: 'Vorschaugröße',
  zoomFit: 'Einpassen',
  zoomIn: 'Vergrößern',
  zoomOut: 'Verkleinern',
  zoomLevel: 'Zoom {percent} %',

  statusSaved: 'In der Cloud gespeichert',
  statusSavedLocal: 'Lokal gespeichert',
  statusOffline: 'Offline, Synchronisierung folgt',
  statusSaving: 'Wird gespeichert...',
  statusUnsaved: 'Ungespeicherte Änderungen',
  statusError: 'Speichern fehlgeschlagen',
  retry: 'Erneut versuchen',

  conflictTitle: 'Widersprüchliche Bearbeitungen gefunden',
  conflictBody:
    'In Ihrem Browser wurde eine andere Version dieses Entwurfs gefunden. Welche Version möchten Sie behalten?',
  conflictKeepLocal: 'Browser-Version behalten',
  conflictKeepCloud: 'Cloud-Version behalten',
  multiTabWarning: 'Dieser Entwurf ist in einem anderen Tab geöffnet.',

  resetTitle: 'Auf Vorlagenstandard zurücksetzen?',
  resetBody:
    'Ihre Texte, Farben und Schriften werden durch die Originale der Vorlage ersetzt. Sie können das rückgängig machen.',
  resetConfirm: 'Zurücksetzen',
  cancel: 'Abbrechen',

  sectionsTitle: 'Abschnitte',
  sectionHidden: 'Ausgeblendet',
  sectionLocked: 'Gesperrter Abschnitt',
  canvasLabel: 'Einladungsfläche',
  tabSelection: 'Auswahl',
  tabTheme: 'Design',
  tabEvent: 'Veranstaltung',
  loadingEditor: 'Editor wird geladen...',
  sectionTypes: {
    hero: 'Titelbereich',
    couple: 'Paar',
    story: 'Unsere Geschichte',
    eventDetails: 'Veranstaltungsdetails',
    countdown: 'Countdown',
    schedule: 'Programm',
    gallery: 'Galerie',
    venue: 'Ort',
    familyList: 'Familie',
    hostMessage: 'Nachricht der Gastgeber',
    rsvp: 'Zusage',
    gifts: 'Geschenke',
    video: 'Video',
    dressCode: 'Dresscode',
    footer: 'Fußzeile',
    custom: 'Eigener Abschnitt',
  },
  elementKinds: {
    text: 'Text',
    image: 'Bild',
    button: 'Schaltfläche',
    divider: 'Trennlinie',
    icon: 'Symbol',
    map: 'Karte',
    countdown: 'Countdown',
  },

  noSelection:
    'Wählen Sie ein Element oder einen Abschnitt auf der Fläche, um es zu bearbeiten.',
  editHint: 'Doppelklicken Sie auf Text, um direkt auf der Fläche zu schreiben.',
  editOnCanvas: 'Auf der Fläche bearbeiten',
  textLockedHint: 'Dieser Text ist von der Vorlage festgelegt.',
  textValue: 'Text',
  fontFamily: 'Schrift',
  fontSize: 'Größe',
  fontWeight: 'Stärke',
  bold: 'Fett',
  italic: 'Kursiv',
  colour: 'Farbe',
  alignment: 'Ausrichtung',
  alignLeft: 'Linksbündig',
  alignCenter: 'Zentriert',
  alignRight: 'Rechtsbündig',
  alignJustify: 'Blocksatz',
  letterSpacing: 'Buchstabenabstand',
  lineHeight: 'Zeilenhöhe',
  uppercase: 'Großbuchstaben',
  buttonLabel: 'Beschriftung',
  iconChoice: 'Symbol',
  iconFixed: 'Dieses Symbol ist von der Vorlage festgelegt.',
  sectionBackground: 'Hintergrundfarbe',
  sectionBackgroundFixed: 'Dieser Abschnitt hat einen Bild- oder Verlaufshintergrund.',
  otherElementHint: 'Wählen Sie ein Element aus, um Layout-Steuerelemente zu sehen.',
  elementToolbar: 'Textformatierung',

  layoutPosition: 'Position',
  layoutSize: 'Größe',
  layoutRotation: 'Drehung',
  layoutZOrder: 'Ebenenreihenfolge',
  layoutBringForward: 'In den Vordergrund',
  layoutSendBackward: 'In den Hintergrund',
  layoutAlignTitle: 'Ausrichten',
  layoutAlignLeft: 'Links ausrichten',
  layoutAlignHCenter: 'Horizontal zentrieren',
  layoutAlignRight: 'Rechts ausrichten',
  layoutAlignTop: 'Oben ausrichten',
  layoutAlignVCenter: 'Vertikal zentrieren',
  layoutAlignBottom: 'Unten ausrichten',
  layoutMobileOverride: 'Mobil-Überschreibung',
  layoutCopyDesktop: 'Desktop-Layout auf Mobil kopieren',
  layoutCopyDesktopDone: 'Desktop-Layout auf Mobil kopiert.',
  layoutMoveLocked: 'Dieses Element kann nicht verschoben werden.',
  layoutResizeLocked: 'Dieses Element kann nicht skaliert werden.',
  layoutSizeLimit: 'Die Größe liegt außerhalb des erlaubten Bereichs.',
  posX: 'X',
  posY: 'Y',
  posW: 'B',
  posH: 'H',

  sectionMoveUp: 'Nach oben',
  sectionMoveDown: 'Nach unten',
  sectionShowHide: 'Anzeigen / ausblenden',
  sectionDuplicate: 'Duplizieren',
  sectionDelete: 'Abschnitt löschen',
  sectionDeleteConfirm: 'Löschen',
  sectionAddTitle: 'Abschnitt hinzufügen',
  sectionAddButton: 'Hinzufügen',
  sectionMaxInstances: 'Die Vorlage erlaubt nur einen Abschnitt dieses Typs.',
  sectionLockedHint:
    'Dieser Abschnitt wird von der Vorlage benötigt und kann nicht entfernt werden.',

  customColour: 'Eigene Farbe',
  hexValue: 'Hex-Wert',
  hexInvalid: 'Verwenden Sie eine Hex-Farbe wie #C9A227',
  rangeHint: 'Geben Sie einen Wert zwischen {min} und {max} ein',
  fontNotSet: 'Nicht festgelegt',

  palettes: 'Farbpaletten',
  paletteTemplate: 'Vorlage',
  paletteNames: {
    ivorySage: 'Elfenbein und Salbei',
    midnightGold: 'Mitternacht und Gold',
    blushRose: 'Zartes Rosé',
    oceanBreeze: 'Meeresbrise',
    forestNight: 'Waldnacht',
  },
  paletteColours: 'Farben',
  paletteKeys: {
    primary: 'Primär',
    secondary: 'Sekundär',
    accent: 'Akzent',
    background: 'Hintergrund',
    surface: 'Fläche',
    text: 'Text',
    mutedText: 'Gedämpfter Text',
  },
  themeFonts: 'Schriften',
  fontHeading: 'Überschrift',
  fontBody: 'Fließtext',
  fontScript: 'Schreibschrift',
  textScale: 'Textgröße',
  cornerRadius: 'Eckenradius',
  pattern: 'Hintergrundmuster',
  patternTypes: {
    none: 'Keines',
    floral: 'Blumen',
    confetti: 'Konfetti',
    paisley: 'Paisley',
    geometric: 'Geometrisch',
    damask: 'Damast',
    botanical: 'Botanische Linien',
    dotgrid: 'Punktraster',
    starfield: 'Sternenhimmel',
    lattice: 'Gitter',
    stone: 'Stein',
    linen: 'Leinen',
    weave: 'Gewebe',
  },
  patternStrength: 'Musterstärke',

  eventBoundHint: 'Namen, Daten und Ort werden überall aktualisiert, wo sie vorkommen.',
  eventTitle: 'Titel der Einladung',
  eventTitleHelp: 'Wird für den Browser-Tab und Link-Vorschauen verwendet.',
  eventHosts: 'Gastgeber',
  hostName: 'Name',
  hostRole: 'Rolle',
  addHost: 'Gastgeber hinzufügen',
  remove: 'Entfernen',
  eventWhen: 'Datum und Uhrzeit',
  eventDate: 'Datum',
  eventTime: 'Uhrzeit',
  eventTimezone: 'Zeitzone',
  eventVenue: 'Ort',
  venueName: 'Name des Ortes',
  venueAddress: 'Adresse',
  venueMapUrl: 'Kartenlink',
  mapUrlInvalid: 'Geben Sie einen Link ein, der mit https:// beginnt',
  eventSchedule: 'Programm',
  scheduleTitle: 'Titel',
  scheduleTime: 'Wann',
  scheduleLocation: 'Wo',
  addScheduleItem: 'Eintrag hinzufügen',
  eventRsvp: 'Zusage',
  rsvpEnabled: 'Zusagen sammeln',
  rsvpDeadline: 'Antwort bis',
  rsvpFields: {
    name: 'Name',
    email: 'E-Mail',
    phone: 'Telefon',
    attending: 'Teilnahme',
    guests: 'Gästeanzahl',
    dietary: 'Ernährungswünsche',
    message: 'Nachricht',
  },

  notices: {
    textLocked: 'Dieser Text ist von der Vorlage festgelegt.',
    fontNotAllowed: 'Diese Schrift ist in dieser Vorlage nicht verfügbar.',
    iconNotAllowed: 'Dieses Symbol ist für diese Stelle nicht verfügbar.',
    scheduleFull: 'Diese Vorlage hat keinen Platz für weitere Programmpunkte.',
    invalid:
      'Diese Änderung würde die Einladung ungültig machen und wurde nicht übernommen.',
    notFound: 'Dieses Element existiert nicht mehr.',
    locked: 'Dieser Abschnitt ist gesperrt.',
    maxInstances: 'Die maximale Anzahl dieses Abschnittstyps ist erreicht.',
    moveLocked: 'Dieses Element kann nicht verschoben werden.',
    resizeLocked: 'Dieses Element kann nicht skaliert werden.',
    sizeLimitViolation: 'Diese Größe liegt außerhalb des erlaubten Bereichs.',
  },

  tourSkip: 'Tour überspringen',
  tourNext: 'Weiter',
  tourDone: 'Verstanden',
  tourStep: 'Schritt {current} von {total}',
  tour: [
    {
      title: 'Ihre Abschnitte',
      body: 'Alle Teile der Einladung sind hier aufgelistet. Klicken Sie auf einen, um dorthin zu springen.',
    },
    {
      title: 'Auf der Fläche bearbeiten',
      body: 'Klicken Sie auf etwas, um es auszuwählen. Doppelklicken Sie auf Text, um direkt auf der Einladung zu schreiben.',
    },
    {
      title: 'Eigenschaften',
      body: 'Schriften, Farben und Veranstaltungsdetails finden Sie rechts. Namen und Daten werden überall aktualisiert.',
    },
    {
      title: 'Alles rückgängig machen',
      body: 'Nutzen Sie oben Rückgängig und Wiederholen (Strg oder Cmd + Z). Ihre Änderungen werden automatisch gespeichert.',
    },
  ],
};

const es: EditorStrings = {
  backToDashboard: 'Volver al panel',
  undo: 'Deshacer',
  redo: 'Rehacer',
  preview: 'Vista previa',
  submit: 'Enviar',
  resetDefaults: 'Restablecer valores de la plantilla',
  deviceDesktop: 'Escritorio',
  deviceTablet: 'Tableta',
  deviceMobile: 'Móvil',
  deviceGroup: 'Tamaño de vista previa',
  zoomFit: 'Ajustar',
  zoomIn: 'Acercar',
  zoomOut: 'Alejar',
  zoomLevel: 'Zoom {percent} %',

  statusSaved: 'Guardado en la nube',
  statusSavedLocal: 'Guardado localmente',
  statusOffline: 'Sin conexión, se sincronizará',
  statusSaving: 'Guardando...',
  statusUnsaved: 'Cambios sin guardar',
  statusError: 'No se pudo guardar',
  retry: 'Reintentar',

  conflictTitle: 'Se encontraron ediciones conflictivas',
  conflictBody:
    'Se encontró una versión diferente de este borrador en su navegador. ¿Qué versión desea conservar?',
  conflictKeepLocal: 'Conservar versión del navegador',
  conflictKeepCloud: 'Conservar versión en la nube',
  multiTabWarning: 'Este borrador está abierto en otra pestaña.',

  resetTitle: '¿Restablecer los valores de la plantilla?',
  resetBody:
    'Tus textos, colores y fuentes se sustituyen por los originales de la plantilla. Puedes deshacerlo.',
  resetConfirm: 'Restablecer',
  cancel: 'Cancelar',

  sectionsTitle: 'Secciones',
  sectionHidden: 'Oculta',
  sectionLocked: 'Sección bloqueada',
  canvasLabel: 'Lienzo de la invitación',
  tabSelection: 'Selección',
  tabTheme: 'Tema',
  tabEvent: 'Datos del evento',
  loadingEditor: 'Cargando el editor...',
  sectionTypes: {
    hero: 'Portada',
    couple: 'Pareja',
    story: 'Nuestra historia',
    eventDetails: 'Datos del evento',
    countdown: 'Cuenta atrás',
    schedule: 'Programa',
    gallery: 'Galería',
    venue: 'Lugar',
    familyList: 'Familia',
    hostMessage: 'Mensaje de los anfitriones',
    rsvp: 'Confirmación',
    gifts: 'Regalos',
    video: 'Vídeo',
    dressCode: 'Código de vestimenta',
    footer: 'Pie de página',
    custom: 'Personalizada',
  },
  elementKinds: {
    text: 'Texto',
    image: 'Imagen',
    button: 'Botón',
    divider: 'Separador',
    icon: 'Icono',
    map: 'Mapa',
    countdown: 'Cuenta atrás',
  },

  noSelection: 'Selecciona un elemento o una sección en el lienzo para editarlo.',
  editHint: 'Haz doble clic en un texto para escribir directamente en el lienzo.',
  editOnCanvas: 'Editar en el lienzo',
  textLockedHint: 'Este texto lo fija la plantilla.',
  textValue: 'Texto',
  fontFamily: 'Fuente',
  fontSize: 'Tamaño',
  fontWeight: 'Grosor',
  bold: 'Negrita',
  italic: 'Cursiva',
  colour: 'Color',
  alignment: 'Alineación',
  alignLeft: 'Alinear a la izquierda',
  alignCenter: 'Centrar',
  alignRight: 'Alinear a la derecha',
  alignJustify: 'Justificar',
  letterSpacing: 'Espaciado entre letras',
  lineHeight: 'Interlineado',
  uppercase: 'Mayúsculas',
  buttonLabel: 'Texto del botón',
  iconChoice: 'Icono',
  iconFixed: 'Este icono lo fija la plantilla.',
  sectionBackground: 'Color de fondo',
  sectionBackgroundFixed: 'Esta sección usa un fondo de imagen o degradado.',
  otherElementHint: 'Selecciona un elemento para ver los controles de diseño.',
  elementToolbar: 'Formato de texto',

  layoutPosition: 'Posición',
  layoutSize: 'Tamaño',
  layoutRotation: 'Rotación',
  layoutZOrder: 'Orden de capa',
  layoutBringForward: 'Traer adelante',
  layoutSendBackward: 'Enviar atrás',
  layoutAlignTitle: 'Alinear',
  layoutAlignLeft: 'Alinear a la izquierda',
  layoutAlignHCenter: 'Centrar horizontalmente',
  layoutAlignRight: 'Alinear a la derecha',
  layoutAlignTop: 'Alinear arriba',
  layoutAlignVCenter: 'Centrar verticalmente',
  layoutAlignBottom: 'Alinear abajo',
  layoutMobileOverride: 'Ajuste móvil',
  layoutCopyDesktop: 'Copiar diseño de escritorio al móvil',
  layoutCopyDesktopDone: 'Diseño de escritorio copiado al móvil.',
  layoutMoveLocked: 'Este elemento no se puede mover.',
  layoutResizeLocked: 'Este elemento no se puede redimensionar.',
  layoutSizeLimit: 'El tamaño está fuera del rango permitido.',
  posX: 'X',
  posY: 'Y',
  posW: 'An',
  posH: 'Al',

  sectionMoveUp: 'Subir',
  sectionMoveDown: 'Bajar',
  sectionShowHide: 'Mostrar / ocultar',
  sectionDuplicate: 'Duplicar',
  sectionDelete: 'Eliminar sección',
  sectionDeleteConfirm: 'Eliminar',
  sectionAddTitle: 'Agregar sección',
  sectionAddButton: 'Agregar',
  sectionMaxInstances: 'La plantilla solo permite un tipo de sección de este tipo.',
  sectionLockedHint: 'Esta sección es requerida por la plantilla y no se puede eliminar.',

  customColour: 'Color personalizado',
  hexValue: 'Valor hexadecimal',
  hexInvalid: 'Usa un color hexadecimal como #C9A227',
  rangeHint: 'Introduce un valor entre {min} y {max}',
  fontNotSet: 'Sin definir',

  palettes: 'Paletas',
  paletteTemplate: 'Plantilla',
  paletteNames: {
    ivorySage: 'Marfil y salvia',
    midnightGold: 'Medianoche y dorado',
    blushRose: 'Rosa suave',
    oceanBreeze: 'Brisa marina',
    forestNight: 'Noche de bosque',
  },
  paletteColours: 'Colores',
  paletteKeys: {
    primary: 'Primario',
    secondary: 'Secundario',
    accent: 'Acento',
    background: 'Fondo',
    surface: 'Superficie',
    text: 'Texto',
    mutedText: 'Texto atenuado',
  },
  themeFonts: 'Fuentes',
  fontHeading: 'Títulos',
  fontBody: 'Cuerpo',
  fontScript: 'Caligráfica',
  textScale: 'Escala del texto',
  cornerRadius: 'Radio de las esquinas',
  pattern: 'Patrón de fondo',
  patternTypes: {
    none: 'Ninguno',
    floral: 'Floral',
    confetti: 'Confeti',
    paisley: 'Cachemira',
    geometric: 'Geométrico',
  },
  patternStrength: 'Intensidad del patrón',

  eventBoundHint:
    'Los nombres, las fechas y el lugar se actualizan en todos los sitios donde aparecen.',
  eventTitle: 'Título de la invitación',
  eventTitleHelp:
    'Se usa en la pestaña del navegador y en las vistas previas del enlace.',
  eventHosts: 'Anfitriones',
  hostName: 'Nombre',
  hostRole: 'Función',
  addHost: 'Añadir anfitrión',
  remove: 'Quitar',
  eventWhen: 'Fecha y hora',
  eventDate: 'Fecha',
  eventTime: 'Hora',
  eventTimezone: 'Zona horaria',
  eventVenue: 'Lugar',
  venueName: 'Nombre del lugar',
  venueAddress: 'Dirección',
  venueMapUrl: 'Enlace del mapa',
  mapUrlInvalid: 'Introduce un enlace que empiece por https://',
  eventSchedule: 'Programa',
  scheduleTitle: 'Título',
  scheduleTime: 'Cuándo',
  scheduleLocation: 'Dónde',
  addScheduleItem: 'Añadir elemento',
  eventRsvp: 'Confirmación',
  rsvpEnabled: 'Recoger confirmaciones',
  rsvpDeadline: 'Responder antes del',
  rsvpFields: {
    name: 'Nombre',
    email: 'Correo electrónico',
    phone: 'Teléfono',
    attending: 'Asistencia',
    guests: 'Número de invitados',
    dietary: 'Necesidades alimentarias',
    message: 'Mensaje',
  },

  notices: {
    textLocked: 'Este texto lo fija la plantilla.',
    fontNotAllowed: 'Esa fuente no está disponible en esta plantilla.',
    iconNotAllowed: 'Ese icono no está disponible para este lugar.',
    scheduleFull: 'Esta plantilla no tiene espacio para más elementos del programa.',
    invalid: 'Ese cambio dejaría la invitación no válida, así que no se aplicó.',
    notFound: 'Ese elemento ya no existe.',
    locked: 'Esta sección está bloqueada.',
    maxInstances: 'Se ha alcanzado el máximo de este tipo de sección.',
    moveLocked: 'Este elemento no se puede mover.',
    resizeLocked: 'Este elemento no se puede redimensionar.',
    sizeLimitViolation: 'Ese tamaño está fuera del rango permitido.',
  },

  tourSkip: 'Omitir recorrido',
  tourNext: 'Siguiente',
  tourDone: 'Entendido',
  tourStep: 'Paso {current} de {total}',
  tour: [
    {
      title: 'Tus secciones',
      body: 'Aquí aparecen todas las partes de la invitación. Haz clic en una para ir a ella.',
    },
    {
      title: 'Edita en el lienzo',
      body: 'Haz clic en cualquier cosa para seleccionarla. Haz doble clic en un texto para escribir directamente sobre la invitación.',
    },
    {
      title: 'Propiedades',
      body: 'Las fuentes, los colores y los datos del evento están a la derecha. Los nombres y las fechas se actualizan en todas partes.',
    },
    {
      title: 'Deshaz lo que quieras',
      body: 'Usa Deshacer y Rehacer (Ctrl o Cmd + Z) en la parte superior. Tus cambios se guardan automáticamente.',
    },
  ],
};

const it: EditorStrings = {
  backToDashboard: 'Torna alla dashboard',
  undo: 'Annulla',
  redo: 'Ripeti',
  preview: 'Anteprima',
  submit: 'Invia',
  resetDefaults: 'Ripristina i valori del modello',
  deviceDesktop: 'Desktop',
  deviceTablet: 'Tablet',
  deviceMobile: 'Cellulare',
  deviceGroup: 'Dimensione anteprima',
  zoomFit: 'Adatta',
  zoomIn: 'Ingrandisci',
  zoomOut: 'Riduci',
  zoomLevel: 'Zoom {percent}%',

  statusSaved: 'Salvato nel cloud',
  statusSavedLocal: 'Salvato localmente',
  statusOffline: 'Offline, sincronizzazione in sospeso',
  statusSaving: 'Salvataggio...',
  statusUnsaved: 'Modifiche non salvate',
  statusError: 'Salvataggio non riuscito',
  retry: 'Riprova',

  conflictTitle: 'Rilevate modifiche in conflitto',
  conflictBody:
    'È stata trovata una versione diversa di questa bozza nella cache del browser. Quale versione desideri mantenere?',
  conflictKeepLocal: 'Mantieni versione browser',
  conflictKeepCloud: 'Mantieni versione cloud',
  multiTabWarning: 'Questa bozza è aperta in un’altra scheda.',

  resetTitle: 'Ripristinare i valori del modello?',
  resetBody:
    'Testi, colori e caratteri vengono sostituiti con gli originali del modello. Puoi annullare l’operazione.',
  resetConfirm: 'Ripristina',
  cancel: 'Annulla',

  sectionsTitle: 'Sezioni',
  sectionHidden: 'Nascosta',
  sectionLocked: 'Sezione bloccata',
  canvasLabel: 'Area dell’invito',
  tabSelection: 'Selezione',
  tabTheme: 'Tema',
  tabEvent: 'Dettagli evento',
  loadingEditor: 'Caricamento dell’editor...',
  sectionTypes: {
    hero: 'Copertina',
    couple: 'Coppia',
    story: 'La nostra storia',
    eventDetails: 'Dettagli evento',
    countdown: 'Conto alla rovescia',
    schedule: 'Programma',
    gallery: 'Galleria',
    venue: 'Luogo',
    familyList: 'Famiglia',
    hostMessage: 'Messaggio degli ospitanti',
    rsvp: 'Conferma',
    gifts: 'Regali',
    video: 'Video',
    dressCode: 'Dress code',
    footer: 'Piè di pagina',
    custom: 'Personalizzata',
  },
  elementKinds: {
    text: 'Testo',
    image: 'Immagine',
    button: 'Pulsante',
    divider: 'Divisore',
    icon: 'Icona',
    map: 'Mappa',
    countdown: 'Conto alla rovescia',
  },

  noSelection: 'Seleziona un elemento o una sezione nell’area per modificarlo.',
  editHint: 'Fai doppio clic su un testo per scrivere direttamente nell’area.',
  editOnCanvas: 'Modifica nell’area',
  textLockedHint: 'Questo testo è fissato dal modello.',
  textValue: 'Testo',
  fontFamily: 'Carattere',
  fontSize: 'Dimensione',
  fontWeight: 'Spessore',
  bold: 'Grassetto',
  italic: 'Corsivo',
  colour: 'Colore',
  alignment: 'Allineamento',
  alignLeft: 'Allinea a sinistra',
  alignCenter: 'Centra',
  alignRight: 'Allinea a destra',
  alignJustify: 'Giustifica',
  letterSpacing: 'Spaziatura tra le lettere',
  lineHeight: 'Interlinea',
  uppercase: 'Maiuscolo',
  buttonLabel: 'Etichetta del pulsante',
  iconChoice: 'Icona',
  iconFixed: 'Questa icona è fissata dal modello.',
  sectionBackground: 'Colore di sfondo',
  sectionBackgroundFixed: 'Questa sezione usa uno sfondo con immagine o sfumatura.',
  otherElementHint: 'Seleziona un elemento per vedere i controlli di layout.',
  elementToolbar: 'Formattazione del testo',

  layoutPosition: 'Posizione',
  layoutSize: 'Dimensione',
  layoutRotation: 'Rotazione',
  layoutZOrder: 'Ordine livello',
  layoutBringForward: 'Porta avanti',
  layoutSendBackward: 'Manda indietro',
  layoutAlignTitle: 'Allinea',
  layoutAlignLeft: 'Allinea a sinistra',
  layoutAlignHCenter: 'Centra orizzontalmente',
  layoutAlignRight: 'Allinea a destra',
  layoutAlignTop: 'Allinea in alto',
  layoutAlignVCenter: 'Centra verticalmente',
  layoutAlignBottom: 'Allinea in basso',
  layoutMobileOverride: 'Override mobile',
  layoutCopyDesktop: 'Copia layout desktop su mobile',
  layoutCopyDesktopDone: 'Layout desktop copiato su mobile.',
  layoutMoveLocked: 'Questo elemento non può essere spostato.',
  layoutResizeLocked: 'Questo elemento non può essere ridimensionato.',
  layoutSizeLimit: 'La dimensione è fuori dal range consentito.',
  posX: 'X',
  posY: 'Y',
  posW: 'L',
  posH: 'A',

  sectionMoveUp: 'Sposta su',
  sectionMoveDown: 'Sposta giù',
  sectionShowHide: 'Mostra / nascondi',
  sectionDuplicate: 'Duplica',
  sectionDelete: 'Elimina sezione',
  sectionDeleteConfirm: 'Elimina',
  sectionAddTitle: 'Aggiungi sezione',
  sectionAddButton: 'Aggiungi',
  sectionMaxInstances: 'Il modello consente solo una sezione di questo tipo.',
  sectionLockedHint: 'Questa sezione è richiesta dal modello e non può essere rimossa.',

  customColour: 'Colore personalizzato',
  hexValue: 'Valore esadecimale',
  hexInvalid: 'Usa un colore esadecimale come #C9A227',
  rangeHint: 'Inserisci un valore tra {min} e {max}',
  fontNotSet: 'Non impostato',

  palettes: 'Tavolozze',
  paletteTemplate: 'Modello',
  paletteNames: {
    ivorySage: 'Avorio e salvia',
    midnightGold: 'Mezzanotte e oro',
    blushRose: 'Rosa cipria',
    oceanBreeze: 'Brezza marina',
    forestNight: 'Notte nel bosco',
  },
  paletteColours: 'Colori',
  paletteKeys: {
    primary: 'Primario',
    secondary: 'Secondario',
    accent: 'Accento',
    background: 'Sfondo',
    surface: 'Superficie',
    text: 'Testo',
    mutedText: 'Testo attenuato',
  },
  themeFonts: 'Caratteri',
  fontHeading: 'Titoli',
  fontBody: 'Corpo',
  fontScript: 'Corsivo calligrafico',
  textScale: 'Scala del testo',
  cornerRadius: 'Raggio degli angoli',
  pattern: 'Motivo di sfondo',
  patternTypes: {
    none: 'Nessuno',
    floral: 'Floreale',
    confetti: 'Coriandoli',
    paisley: 'Paisley',
    geometric: 'Geometrico',
  },
  patternStrength: 'Intensità del motivo',

  eventBoundHint: 'Nomi, date e luogo si aggiornano ovunque compaiano.',
  eventTitle: 'Titolo dell’invito',
  eventTitleHelp: 'Usato per la scheda del browser e le anteprime del link.',
  eventHosts: 'Ospitanti',
  hostName: 'Nome',
  hostRole: 'Ruolo',
  addHost: 'Aggiungi ospitante',
  remove: 'Rimuovi',
  eventWhen: 'Data e ora',
  eventDate: 'Data',
  eventTime: 'Ora',
  eventTimezone: 'Fuso orario',
  eventVenue: 'Luogo',
  venueName: 'Nome del luogo',
  venueAddress: 'Indirizzo',
  venueMapUrl: 'Link alla mappa',
  mapUrlInvalid: 'Inserisci un link che inizi con https://',
  eventSchedule: 'Programma',
  scheduleTitle: 'Titolo',
  scheduleTime: 'Quando',
  scheduleLocation: 'Dove',
  addScheduleItem: 'Aggiungi voce',
  eventRsvp: 'Conferma',
  rsvpEnabled: 'Raccogli le conferme',
  rsvpDeadline: 'Rispondere entro',
  rsvpFields: {
    name: 'Nome',
    email: 'E-mail',
    phone: 'Telefono',
    attending: 'Partecipazione',
    guests: 'Numero di ospiti',
    dietary: 'Esigenze alimentari',
    message: 'Messaggio',
  },

  notices: {
    textLocked: 'Questo testo è fissato dal modello.',
    fontNotAllowed: 'Questo carattere non è disponibile in questo modello.',
    iconNotAllowed: 'Questa icona non è disponibile per questo punto.',
    scheduleFull: 'Questo modello non ha spazio per altre voci del programma.',
    invalid:
      'Questa modifica renderebbe l’invito non valido, quindi non è stata applicata.',
    notFound: 'Questo elemento non esiste più.',
    locked: 'Questa sezione è bloccata.',
    maxInstances: 'È stato raggiunto il numero massimo di sezioni di questo tipo.',
    moveLocked: 'Questo elemento non può essere spostato.',
    resizeLocked: 'Questo elemento non può essere ridimensionato.',
    sizeLimitViolation: 'La dimensione è fuori dal range consentito.',
  },

  tourSkip: 'Salta il tour',
  tourNext: 'Avanti',
  tourDone: 'Ho capito',
  tourStep: 'Passaggio {current} di {total}',
  tour: [
    {
      title: 'Le tue sezioni',
      body: 'Qui trovi tutte le parti dell’invito. Fai clic su una per raggiungerla.',
    },
    {
      title: 'Modifica nell’area',
      body: 'Fai clic su qualsiasi elemento per selezionarlo. Fai doppio clic su un testo per scrivere direttamente sull’invito.',
    },
    {
      title: 'Proprietà',
      body: 'Caratteri, colori e dettagli dell’evento sono a destra. Nomi e date si aggiornano ovunque.',
    },
    {
      title: 'Annulla qualsiasi cosa',
      body: 'Usa Annulla e Ripeti (Ctrl o Cmd + Z) in alto. Le modifiche vengono salvate automaticamente.',
    },
  ],
};

const ar: EditorStrings = {
  backToDashboard: 'العودة إلى لوحة التحكم',
  undo: 'تراجع',
  redo: 'إعادة',
  preview: 'معاينة',
  submit: 'إرسال',
  resetDefaults: 'إعادة الضبط إلى إعدادات القالب',
  deviceDesktop: 'حاسوب',
  deviceTablet: 'جهاز لوحي',
  deviceMobile: 'جوال',
  deviceGroup: 'حجم المعاينة',
  zoomFit: 'ملاءمة',
  zoomIn: 'تكبير',
  zoomOut: 'تصغير',
  zoomLevel: 'التكبير {percent}%',

  statusSaved: 'تم الحفظ في السحابة',
  statusSavedLocal: 'تم الحفظ محلياً',
  statusOffline: 'غير متصل، ستتم المزامنة لاحقاً',
  statusSaving: 'جارٍ الحفظ...',
  statusUnsaved: 'تغييرات غير محفوظة',
  statusError: 'تعذر الحفظ',
  retry: 'إعادة المحاولة',

  conflictTitle: 'تم العثور على تعديلات متضاربة',
  conflictBody:
    'تم العثور على نسخة مختلفة من هذه المسودة في المتصفح. ما هي النسخة التي ترغب في الاحتفاظ بها؟',
  conflictKeepLocal: 'الاحتفاظ بنسخة المتصفح',
  conflictKeepCloud: 'الاحتفاظ بنسخة السحابة',
  multiTabWarning: 'هذه المسودة مفتوحة في علامة تبويب أخرى.',

  resetTitle: 'إعادة الضبط إلى إعدادات القالب؟',
  resetBody:
    'سيتم استبدال النصوص والألوان والخطوط بالأصل في القالب. يمكنك التراجع عن ذلك.',
  resetConfirm: 'إعادة الضبط',
  cancel: 'إلغاء',

  sectionsTitle: 'الأقسام',
  sectionHidden: 'مخفي',
  sectionLocked: 'قسم مقفل',
  canvasLabel: 'لوحة الدعوة',
  tabSelection: 'التحديد',
  tabTheme: 'المظهر',
  tabEvent: 'تفاصيل المناسبة',
  loadingEditor: 'جارٍ تحميل المحرر...',
  sectionTypes: {
    hero: 'الواجهة',
    couple: 'العروسان',
    story: 'قصتنا',
    eventDetails: 'تفاصيل المناسبة',
    countdown: 'العد التنازلي',
    schedule: 'البرنامج',
    gallery: 'المعرض',
    venue: 'المكان',
    familyList: 'العائلة',
    hostMessage: 'رسالة المضيف',
    rsvp: 'تأكيد الحضور',
    gifts: 'الهدايا',
    video: 'فيديو',
    dressCode: 'قواعد اللباس',
    footer: 'التذييل',
    custom: 'مخصص',
  },
  elementKinds: {
    text: 'نص',
    image: 'صورة',
    button: 'زر',
    divider: 'فاصل',
    icon: 'أيقونة',
    map: 'خريطة',
    countdown: 'العد التنازلي',
  },

  noSelection: 'حدّد عنصراً أو قسماً على اللوحة لتعديله.',
  editHint: 'انقر مرتين على النص للكتابة مباشرة على اللوحة.',
  editOnCanvas: 'تعديل على اللوحة',
  textLockedHint: 'هذا النص ثابت في القالب.',
  textValue: 'النص',
  fontFamily: 'الخط',
  fontSize: 'الحجم',
  fontWeight: 'السماكة',
  bold: 'عريض',
  italic: 'مائل',
  colour: 'اللون',
  alignment: 'المحاذاة',
  alignLeft: 'محاذاة لليسار',
  alignCenter: 'توسيط',
  alignRight: 'محاذاة لليمين',
  alignJustify: 'ضبط',
  letterSpacing: 'تباعد الأحرف',
  lineHeight: 'ارتفاع السطر',
  uppercase: 'أحرف كبيرة',
  buttonLabel: 'نص الزر',
  iconChoice: 'الأيقونة',
  iconFixed: 'هذه الأيقونة ثابتة في القالب.',
  sectionBackground: 'لون الخلفية',
  sectionBackgroundFixed: 'يستخدم هذا القسم خلفية من صورة أو تدرّج.',
  otherElementHint: 'حدد عنصراً لرؤية عناصر التحكم في التخطيط.',
  elementToolbar: 'تنسيق النص',

  layoutPosition: 'الموضع',
  layoutSize: 'الحجم',
  layoutRotation: 'الدوران',
  layoutZOrder: 'ترتيب الطبقة',
  layoutBringForward: 'إلى الأمام',
  layoutSendBackward: 'إلى الخلف',
  layoutAlignTitle: 'محاذاة',
  layoutAlignLeft: 'محاذاة لليسار',
  layoutAlignHCenter: 'توسيط أفقي',
  layoutAlignRight: 'محاذاة لليمين',
  layoutAlignTop: 'محاذاة للأعلى',
  layoutAlignVCenter: 'توسيط عمودي',
  layoutAlignBottom: 'محاذاة للأسفل',
  layoutMobileOverride: 'تجاوز الجوال',
  layoutCopyDesktop: 'نسخ تخطيط سطح المكتب إلى الجوال',
  layoutCopyDesktopDone: 'تم نسخ تخطيط سطح المكتب إلى الجوال.',
  layoutMoveLocked: 'لا يمكن تحريك هذا العنصر.',
  layoutResizeLocked: 'لا يمكن تغيير حجم هذا العنصر.',
  layoutSizeLimit: 'الحجم خارج النطاق المسموح به.',
  posX: 'X',
  posY: 'Y',
  posW: 'ع',
  posH: 'ط',

  sectionMoveUp: 'تحريك للأعلى',
  sectionMoveDown: 'تحريك للأسفل',
  sectionShowHide: 'إظهار / إخفاء',
  sectionDuplicate: 'تكرار',
  sectionDelete: 'حذف القسم',
  sectionDeleteConfirm: 'حذف',
  sectionAddTitle: 'إضافة قسم',
  sectionAddButton: 'إضافة',
  sectionMaxInstances: 'يسمح القالب بنوع واحد فقط من هذا القسم.',
  sectionLockedHint: 'هذا القسم مطلوب من القالب ولا يمكن إزالته.',

  customColour: 'لون مخصص',
  hexValue: 'قيمة Hex',
  hexInvalid: 'استخدم لوناً بصيغة Hex مثل #C9A227',
  rangeHint: 'أدخل قيمة بين {min} و {max}',
  fontNotSet: 'غير محدد',

  palettes: 'لوحات الألوان',
  paletteTemplate: 'القالب',
  paletteNames: {
    ivorySage: 'عاجي وميرمية',
    midnightGold: 'منتصف الليل والذهبي',
    blushRose: 'وردي خجول',
    oceanBreeze: 'نسيم المحيط',
    forestNight: 'ليل الغابة',
  },
  paletteColours: 'الألوان',
  paletteKeys: {
    primary: 'الأساسي',
    secondary: 'الثانوي',
    accent: 'المميِّز',
    background: 'الخلفية',
    surface: 'السطح',
    text: 'النص',
    mutedText: 'النص الخافت',
  },
  themeFonts: 'الخطوط',
  fontHeading: 'العناوين',
  fontBody: 'النص الأساسي',
  fontScript: 'الخط المنسوخ',
  textScale: 'مقياس النص',
  cornerRadius: 'استدارة الزوايا',
  pattern: 'نقش الخلفية',
  patternTypes: {
    none: 'بدون',
    floral: 'زهري',
    confetti: 'قصاصات ملونة',
    paisley: 'بيزلي',
    geometric: 'هندسي',
  },
  patternStrength: 'قوة النقش',

  eventBoundHint: 'تتحدّث الأسماء والتواريخ والمكان في كل موضع تظهر فيه.',
  eventTitle: 'عنوان الدعوة',
  eventTitleHelp: 'يُستخدم في تبويب المتصفح ومعاينات الرابط.',
  eventHosts: 'المضيفون',
  hostName: 'الاسم',
  hostRole: 'الدور',
  addHost: 'إضافة مضيف',
  remove: 'إزالة',
  eventWhen: 'التاريخ والوقت',
  eventDate: 'التاريخ',
  eventTime: 'الوقت',
  eventTimezone: 'المنطقة الزمنية',
  eventVenue: 'المكان',
  venueName: 'اسم المكان',
  venueAddress: 'العنوان',
  venueMapUrl: 'رابط الخريطة',
  mapUrlInvalid: 'أدخل رابطاً يبدأ بـ https://',
  eventSchedule: 'البرنامج',
  scheduleTitle: 'العنوان',
  scheduleTime: 'متى',
  scheduleLocation: 'أين',
  addScheduleItem: 'إضافة بند',
  eventRsvp: 'تأكيد الحضور',
  rsvpEnabled: 'جمع تأكيدات الحضور',
  rsvpDeadline: 'الرد قبل',
  rsvpFields: {
    name: 'الاسم',
    email: 'البريد الإلكتروني',
    phone: 'الهاتف',
    attending: 'الحضور',
    guests: 'عدد الضيوف',
    dietary: 'الاحتياجات الغذائية',
    message: 'رسالة',
  },

  notices: {
    textLocked: 'هذا النص ثابت في القالب.',
    fontNotAllowed: 'هذا الخط غير متاح في هذا القالب.',
    iconNotAllowed: 'هذه الأيقونة غير متاحة لهذا الموضع.',
    scheduleFull: 'لا يتسع هذا القالب لمزيد من بنود البرنامج.',
    invalid: 'سيجعل هذا التغيير الدعوة غير صالحة، لذلك لم يُطبَّق.',
    notFound: 'هذا العنصر لم يعد موجوداً.',
    locked: 'هذا القسم مقفل ولا يمكن تغييره.',
    maxInstances: 'تم الوصول إلى الحد الأقصى من هذا النوع من الأقسام.',
    moveLocked: 'لا يمكن تحريك هذا العنصر.',
    resizeLocked: 'لا يمكن تغيير حجم هذا العنصر.',
    sizeLimitViolation: 'الحجم خارج النطاق المسموح به.',
  },

  tourSkip: 'تخطي الجولة',
  tourNext: 'التالي',
  tourDone: 'فهمت',
  tourStep: 'الخطوة {current} من {total}',
  tour: [
    {
      title: 'أقسامك',
      body: 'تظهر هنا جميع أجزاء الدعوة. انقر على أي قسم للانتقال إليه.',
    },
    {
      title: 'عدّل على اللوحة',
      body: 'انقر على أي شيء لتحديده. انقر مرتين على النص للكتابة مباشرة على الدعوة.',
    },
    {
      title: 'الخصائص',
      body: 'الخطوط والألوان وتفاصيل المناسبة موجودة في الجانب. تتحدّث الأسماء والتواريخ في كل مكان.',
    },
    {
      title: 'تراجع عن أي شيء',
      body: 'استخدم تراجع وإعادة (Ctrl أو Cmd + Z) في الأعلى. تُحفظ تغييراتك تلقائياً.',
    },
  ],
};

export const editorStrings: Record<SupportedLanguage, EditorStrings> = {
  en,
  hi,
  de,
  es,
  it,
  ar,
};
