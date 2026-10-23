import { z } from 'zod';
export declare const CURRENT_SCHEMA_VERSION = 1;
/** Upper bound for a serialised metadata document (bytes). Enforced by validateMetadata(). */
export declare const MAX_METADATA_BYTES = 1000000;
export declare const IdSchema: z.ZodString;
export declare const HexColorSchema: z.ZodString;
/**
 * Asset URL: absolute http(s) URL, or a root-relative path (bundled samples, e.g. "/samples/a.jpg").
 * Rejects javascript:, data: and protocol-relative ("//host") URLs. CDN-host allow-listing is a
 * server concern (it needs the env), done on write.
 */
export declare const AssetUrlSchema: z.ZodString;
export declare const SECTION_TYPES: readonly [
  'hero',
  'couple',
  'story',
  'eventDetails',
  'countdown',
  'schedule',
  'gallery',
  'venue',
  'familyList',
  'hostMessage',
  'rsvp',
  'gifts',
  'video',
  'dressCode',
  'footer',
  'custom',
];
export declare const SectionTypeSchema: z.ZodEnum<
  [
    'hero',
    'couple',
    'story',
    'eventDetails',
    'countdown',
    'schedule',
    'gallery',
    'venue',
    'familyList',
    'hostMessage',
    'rsvp',
    'gifts',
    'video',
    'dressCode',
    'footer',
    'custom',
  ]
>;
export type SectionType = z.infer<typeof SectionTypeSchema>;
export declare const ELEMENT_KINDS: readonly [
  'text',
  'image',
  'button',
  'divider',
  'icon',
  'map',
  'countdown',
];
export declare const ElementKindSchema: z.ZodEnum<
  ['text', 'image', 'button', 'divider', 'icon', 'map', 'countdown']
>;
export type ElementKind = z.infer<typeof ElementKindSchema>;
export declare const IMAGE_ORIENTATIONS: readonly ['landscape', 'portrait', 'square'];
export declare const ImageOrientationSchema: z.ZodEnum<
  ['landscape', 'portrait', 'square']
>;
export type ImageOrientation = z.infer<typeof ImageOrientationSchema>;
export declare const IMAGE_SHAPES: readonly [
  'rect',
  'circle',
  'arch',
  'rounded',
  'heart',
];
export declare const ImageShapeSchema: z.ZodEnum<
  ['rect', 'circle', 'arch', 'rounded', 'heart']
>;
export type ImageShape = z.infer<typeof ImageShapeSchema>;
export declare const ANIMATION_TYPES: readonly [
  'none',
  'fadeIn',
  'fadeUp',
  'zoomIn',
  'slideLeft',
  'slideRight',
];
export declare const AnimationTypeSchema: z.ZodEnum<
  ['none', 'fadeIn', 'fadeUp', 'zoomIn', 'slideLeft', 'slideRight']
>;
export type AnimationType = z.infer<typeof AnimationTypeSchema>;
export declare const BACKGROUND_PATTERNS: readonly [
  'none',
  'floral',
  'confetti',
  'paisley',
  'geometric',
];
export declare const RSVP_FIELDS: readonly [
  'name',
  'email',
  'phone',
  'attending',
  'guests',
  'dietary',
  'message',
];
export declare const PaletteSchema: z.ZodObject<
  {
    primary: z.ZodString;
    secondary: z.ZodString;
    accent: z.ZodString;
    background: z.ZodString;
    surface: z.ZodString;
    text: z.ZodString;
    mutedText: z.ZodString;
  },
  'strict',
  z.ZodTypeAny,
  {
    text: string;
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    mutedText: string;
  },
  {
    text: string;
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    mutedText: string;
  }
>;
export type Palette = z.infer<typeof PaletteSchema>;
export declare const FontSpecSchema: z.ZodObject<
  {
    family: z.ZodString;
    weight: z.ZodNumber;
  },
  'strict',
  z.ZodTypeAny,
  {
    family: string;
    weight: number;
  },
  {
    family: string;
    weight: number;
  }
>;
export type FontSpec = z.infer<typeof FontSpecSchema>;
export declare const ThemeSchema: z.ZodObject<
  {
    palette: z.ZodObject<
      {
        primary: z.ZodString;
        secondary: z.ZodString;
        accent: z.ZodString;
        background: z.ZodString;
        surface: z.ZodString;
        text: z.ZodString;
        mutedText: z.ZodString;
      },
      'strict',
      z.ZodTypeAny,
      {
        text: string;
        primary: string;
        secondary: string;
        accent: string;
        background: string;
        surface: string;
        mutedText: string;
      },
      {
        text: string;
        primary: string;
        secondary: string;
        accent: string;
        background: string;
        surface: string;
        mutedText: string;
      }
    >;
    fonts: z.ZodObject<
      {
        heading: z.ZodObject<
          {
            family: z.ZodString;
            weight: z.ZodNumber;
          },
          'strict',
          z.ZodTypeAny,
          {
            family: string;
            weight: number;
          },
          {
            family: string;
            weight: number;
          }
        >;
        body: z.ZodObject<
          {
            family: z.ZodString;
            weight: z.ZodNumber;
          },
          'strict',
          z.ZodTypeAny,
          {
            family: string;
            weight: number;
          },
          {
            family: string;
            weight: number;
          }
        >;
        script: z.ZodOptional<
          z.ZodObject<
            {
              family: z.ZodString;
              weight: z.ZodNumber;
            },
            'strict',
            z.ZodTypeAny,
            {
              family: string;
              weight: number;
            },
            {
              family: string;
              weight: number;
            }
          >
        >;
      },
      'strict',
      z.ZodTypeAny,
      {
        heading: {
          family: string;
          weight: number;
        };
        body: {
          family: string;
          weight: number;
        };
        script?:
          | {
              family: string;
              weight: number;
            }
          | undefined;
      },
      {
        heading: {
          family: string;
          weight: number;
        };
        body: {
          family: string;
          weight: number;
        };
        script?:
          | {
              family: string;
              weight: number;
            }
          | undefined;
      }
    >;
    baseFontScale: z.ZodNumber;
    radius: z.ZodNumber;
    backgroundPattern: z.ZodOptional<
      z.ZodObject<
        {
          type: z.ZodEnum<['none', 'floral', 'confetti', 'paisley', 'geometric']>;
          opacity: z.ZodNumber;
        },
        'strict',
        z.ZodTypeAny,
        {
          type: 'none' | 'floral' | 'confetti' | 'paisley' | 'geometric';
          opacity: number;
        },
        {
          type: 'none' | 'floral' | 'confetti' | 'paisley' | 'geometric';
          opacity: number;
        }
      >
    >;
  },
  'strict',
  z.ZodTypeAny,
  {
    palette: {
      text: string;
      primary: string;
      secondary: string;
      accent: string;
      background: string;
      surface: string;
      mutedText: string;
    };
    fonts: {
      heading: {
        family: string;
        weight: number;
      };
      body: {
        family: string;
        weight: number;
      };
      script?:
        | {
            family: string;
            weight: number;
          }
        | undefined;
    };
    baseFontScale: number;
    radius: number;
    backgroundPattern?:
      | {
          type: 'none' | 'floral' | 'confetti' | 'paisley' | 'geometric';
          opacity: number;
        }
      | undefined;
  },
  {
    palette: {
      text: string;
      primary: string;
      secondary: string;
      accent: string;
      background: string;
      surface: string;
      mutedText: string;
    };
    fonts: {
      heading: {
        family: string;
        weight: number;
      };
      body: {
        family: string;
        weight: number;
      };
      script?:
        | {
            family: string;
            weight: number;
          }
        | undefined;
    };
    baseFontScale: number;
    radius: number;
    backgroundPattern?:
      | {
          type: 'none' | 'floral' | 'confetti' | 'paisley' | 'geometric';
          opacity: number;
        }
      | undefined;
  }
>;
export type Theme = z.infer<typeof ThemeSchema>;
/** Every field is optional: unset fields inherit from the theme / template defaults. */
export declare const TextStyleSchema: z.ZodObject<
  {
    fontFamily: z.ZodOptional<z.ZodString>;
    fontSize: z.ZodOptional<z.ZodNumber>;
    fontWeight: z.ZodOptional<z.ZodNumber>;
    fontStyle: z.ZodOptional<z.ZodEnum<['normal', 'italic']>>;
    letterSpacing: z.ZodOptional<z.ZodNumber>;
    lineHeight: z.ZodOptional<z.ZodNumber>;
    color: z.ZodOptional<z.ZodString>;
    textAlign: z.ZodOptional<z.ZodEnum<['left', 'center', 'right', 'justify']>>;
    textTransform: z.ZodOptional<
      z.ZodEnum<['none', 'uppercase', 'lowercase', 'capitalize']>
    >;
    opacity: z.ZodOptional<z.ZodNumber>;
  },
  'strict',
  z.ZodTypeAny,
  {
    opacity?: number | undefined;
    fontFamily?: string | undefined;
    fontSize?: number | undefined;
    fontWeight?: number | undefined;
    fontStyle?: 'normal' | 'italic' | undefined;
    letterSpacing?: number | undefined;
    lineHeight?: number | undefined;
    color?: string | undefined;
    textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
    textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
  },
  {
    opacity?: number | undefined;
    fontFamily?: string | undefined;
    fontSize?: number | undefined;
    fontWeight?: number | undefined;
    fontStyle?: 'normal' | 'italic' | undefined;
    letterSpacing?: number | undefined;
    lineHeight?: number | undefined;
    color?: string | undefined;
    textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
    textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
  }
>;
export type TextStyle = z.infer<typeof TextStyleSchema>;
export declare const TextContentSchema: z.ZodObject<
  {
    value: z.ZodString;
    /** Sanitised HTML subset. Sanitisation is enforced server-side on write. */
    richValue: z.ZodOptional<z.ZodString>;
    /** Binding key, e.g. "eventData.date": the renderer fills this text from eventData. */
    key: z.ZodOptional<z.ZodString>;
  },
  'strict',
  z.ZodTypeAny,
  {
    value: string;
    richValue?: string | undefined;
    key?: string | undefined;
  },
  {
    value: string;
    richValue?: string | undefined;
    key?: string | undefined;
  }
>;
export type TextContent = z.infer<typeof TextContentSchema>;
export declare const ImageContentSchema: z.ZodObject<
  {
    assetId: z.ZodString;
    /** Absent for bundled sample images. */
    s3Key: z.ZodOptional<z.ZodString>;
    url: z.ZodString;
    thumbUrl: z.ZodOptional<z.ZodString>;
    naturalWidth: z.ZodNumber;
    naturalHeight: z.ZodNumber;
    fit: z.ZodEnum<['cover', 'contain']>;
    focalPoint: z.ZodObject<
      {
        x: z.ZodNumber;
        y: z.ZodNumber;
      },
      'strict',
      z.ZodTypeAny,
      {
        x: number;
        y: number;
      },
      {
        x: number;
        y: number;
      }
    >;
    crop: z.ZodOptional<
      z.ZodObject<
        {
          x: z.ZodNumber;
          y: z.ZodNumber;
          w: z.ZodNumber;
          h: z.ZodNumber;
        },
        'strict',
        z.ZodTypeAny,
        {
          x: number;
          y: number;
          w: number;
          h: number;
        },
        {
          x: number;
          y: number;
          w: number;
          h: number;
        }
      >
    >;
    orientation: z.ZodEnum<['landscape', 'portrait', 'square']>;
    shape: z.ZodEnum<['rect', 'circle', 'arch', 'rounded', 'heart']>;
    /** May be empty in a draft; the submit checklist requires it. */
    alt: z.ZodString;
    filter: z.ZodOptional<
      z.ZodObject<
        {
          brightness: z.ZodNumber;
          contrast: z.ZodNumber;
          grayscale: z.ZodNumber;
        },
        'strict',
        z.ZodTypeAny,
        {
          brightness: number;
          contrast: number;
          grayscale: number;
        },
        {
          brightness: number;
          contrast: number;
          grayscale: number;
        }
      >
    >;
  },
  'strict',
  z.ZodTypeAny,
  {
    assetId: string;
    url: string;
    naturalWidth: number;
    naturalHeight: number;
    fit: 'cover' | 'contain';
    focalPoint: {
      x: number;
      y: number;
    };
    orientation: 'landscape' | 'portrait' | 'square';
    shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
    alt: string;
    filter?:
      | {
          brightness: number;
          contrast: number;
          grayscale: number;
        }
      | undefined;
    s3Key?: string | undefined;
    thumbUrl?: string | undefined;
    crop?:
      | {
          x: number;
          y: number;
          w: number;
          h: number;
        }
      | undefined;
  },
  {
    assetId: string;
    url: string;
    naturalWidth: number;
    naturalHeight: number;
    fit: 'cover' | 'contain';
    focalPoint: {
      x: number;
      y: number;
    };
    orientation: 'landscape' | 'portrait' | 'square';
    shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
    alt: string;
    filter?:
      | {
          brightness: number;
          contrast: number;
          grayscale: number;
        }
      | undefined;
    s3Key?: string | undefined;
    thumbUrl?: string | undefined;
    crop?:
      | {
          x: number;
          y: number;
          w: number;
          h: number;
        }
      | undefined;
  }
>;
export type ImageContent = z.infer<typeof ImageContentSchema>;
export declare const ButtonContentSchema: z.ZodObject<
  {
    label: z.ZodString;
    action: z.ZodEnum<['link', 'rsvp', 'calendar', 'map']>;
    /** Only for action "link": http(s), mailto:, tel: or an in-page "#anchor". */
    href: z.ZodOptional<z.ZodString>;
  },
  'strict',
  z.ZodTypeAny,
  {
    label: string;
    action: 'map' | 'rsvp' | 'link' | 'calendar';
    href?: string | undefined;
  },
  {
    label: string;
    action: 'map' | 'rsvp' | 'link' | 'calendar';
    href?: string | undefined;
  }
>;
export type ButtonContent = z.infer<typeof ButtonContentSchema>;
export declare const IconContentSchema: z.ZodObject<
  {
    /** Icon name resolved by the web app's icon set (e.g. "om", "crescent", "cake"). */
    name: z.ZodString;
  },
  'strict',
  z.ZodTypeAny,
  {
    name: string;
  },
  {
    name: string;
  }
>;
export type IconContent = z.infer<typeof IconContentSchema>;
declare const LayoutBoxSchema: z.ZodObject<
  {
    x: z.ZodNumber;
    y: z.ZodNumber;
    w: z.ZodNumber;
    h: z.ZodNumber;
    z: z.ZodNumber;
    rotation: z.ZodNumber;
  },
  'strict',
  z.ZodTypeAny,
  {
    x: number;
    y: number;
    w: number;
    h: number;
    z: number;
    rotation: number;
  },
  {
    x: number;
    y: number;
    w: number;
    h: number;
    z: number;
    rotation: number;
  }
>;
export declare const LayoutSchema: z.ZodObject<
  {
    x: z.ZodNumber;
    y: z.ZodNumber;
    w: z.ZodNumber;
    h: z.ZodNumber;
    z: z.ZodNumber;
    rotation: z.ZodNumber;
  } & {
    breakpoints: z.ZodOptional<
      z.ZodObject<
        {
          mobile: z.ZodOptional<
            z.ZodObject<
              {
                x: z.ZodOptional<z.ZodNumber>;
                y: z.ZodOptional<z.ZodNumber>;
                w: z.ZodOptional<z.ZodNumber>;
                h: z.ZodOptional<z.ZodNumber>;
                z: z.ZodOptional<z.ZodNumber>;
                rotation: z.ZodOptional<z.ZodNumber>;
              },
              'strict',
              z.ZodTypeAny,
              {
                x?: number | undefined;
                y?: number | undefined;
                w?: number | undefined;
                h?: number | undefined;
                z?: number | undefined;
                rotation?: number | undefined;
              },
              {
                x?: number | undefined;
                y?: number | undefined;
                w?: number | undefined;
                h?: number | undefined;
                z?: number | undefined;
                rotation?: number | undefined;
              }
            >
          >;
        },
        'strict',
        z.ZodTypeAny,
        {
          mobile?:
            | {
                x?: number | undefined;
                y?: number | undefined;
                w?: number | undefined;
                h?: number | undefined;
                z?: number | undefined;
                rotation?: number | undefined;
              }
            | undefined;
        },
        {
          mobile?:
            | {
                x?: number | undefined;
                y?: number | undefined;
                w?: number | undefined;
                h?: number | undefined;
                z?: number | undefined;
                rotation?: number | undefined;
              }
            | undefined;
        }
      >
    >;
  },
  'strict',
  z.ZodTypeAny,
  {
    x: number;
    y: number;
    w: number;
    h: number;
    z: number;
    rotation: number;
    breakpoints?:
      | {
          mobile?:
            | {
                x?: number | undefined;
                y?: number | undefined;
                w?: number | undefined;
                h?: number | undefined;
                z?: number | undefined;
                rotation?: number | undefined;
              }
            | undefined;
        }
      | undefined;
  },
  {
    x: number;
    y: number;
    w: number;
    h: number;
    z: number;
    rotation: number;
    breakpoints?:
      | {
          mobile?:
            | {
                x?: number | undefined;
                y?: number | undefined;
                w?: number | undefined;
                h?: number | undefined;
                z?: number | undefined;
                rotation?: number | undefined;
              }
            | undefined;
        }
      | undefined;
  }
>;
export type Layout = z.infer<typeof LayoutSchema>;
export type LayoutBox = z.infer<typeof LayoutBoxSchema>;
export declare const AnimationSchema: z.ZodObject<
  {
    type: z.ZodEnum<['none', 'fadeIn', 'fadeUp', 'zoomIn', 'slideLeft', 'slideRight']>;
    delay: z.ZodNumber;
    duration: z.ZodNumber;
  },
  'strict',
  z.ZodTypeAny,
  {
    type: 'none' | 'fadeIn' | 'fadeUp' | 'zoomIn' | 'slideLeft' | 'slideRight';
    delay: number;
    duration: number;
  },
  {
    type: 'none' | 'fadeIn' | 'fadeUp' | 'zoomIn' | 'slideLeft' | 'slideRight';
    delay: number;
    duration: number;
  }
>;
export type Animation = z.infer<typeof AnimationSchema>;
export declare const EditableFlagsSchema: z.ZodObject<
  {
    text: z.ZodBoolean;
    move: z.ZodBoolean;
    resize: z.ZodBoolean;
    delete: z.ZodBoolean;
  },
  'strict',
  z.ZodTypeAny,
  {
    text: boolean;
    move: boolean;
    resize: boolean;
    delete: boolean;
  },
  {
    text: boolean;
    move: boolean;
    resize: boolean;
    delete: boolean;
  }
>;
export type EditableFlags = z.infer<typeof EditableFlagsSchema>;
export declare const ElementSchema: z.ZodEffects<
  z.ZodObject<
    {
      id: z.ZodString;
      kind: z.ZodEnum<['text', 'image', 'button', 'divider', 'icon', 'map', 'countdown']>;
      /** Stable template-defined slot name (e.g. "hero.title"); the manifest locks elements by slot. */
      slot: z.ZodOptional<z.ZodString>;
      text: z.ZodOptional<
        z.ZodObject<
          {
            value: z.ZodString;
            /** Sanitised HTML subset. Sanitisation is enforced server-side on write. */
            richValue: z.ZodOptional<z.ZodString>;
            /** Binding key, e.g. "eventData.date": the renderer fills this text from eventData. */
            key: z.ZodOptional<z.ZodString>;
          },
          'strict',
          z.ZodTypeAny,
          {
            value: string;
            richValue?: string | undefined;
            key?: string | undefined;
          },
          {
            value: string;
            richValue?: string | undefined;
            key?: string | undefined;
          }
        >
      >;
      style: z.ZodOptional<
        z.ZodObject<
          {
            fontFamily: z.ZodOptional<z.ZodString>;
            fontSize: z.ZodOptional<z.ZodNumber>;
            fontWeight: z.ZodOptional<z.ZodNumber>;
            fontStyle: z.ZodOptional<z.ZodEnum<['normal', 'italic']>>;
            letterSpacing: z.ZodOptional<z.ZodNumber>;
            lineHeight: z.ZodOptional<z.ZodNumber>;
            color: z.ZodOptional<z.ZodString>;
            textAlign: z.ZodOptional<z.ZodEnum<['left', 'center', 'right', 'justify']>>;
            textTransform: z.ZodOptional<
              z.ZodEnum<['none', 'uppercase', 'lowercase', 'capitalize']>
            >;
            opacity: z.ZodOptional<z.ZodNumber>;
          },
          'strict',
          z.ZodTypeAny,
          {
            opacity?: number | undefined;
            fontFamily?: string | undefined;
            fontSize?: number | undefined;
            fontWeight?: number | undefined;
            fontStyle?: 'normal' | 'italic' | undefined;
            letterSpacing?: number | undefined;
            lineHeight?: number | undefined;
            color?: string | undefined;
            textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
            textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
          },
          {
            opacity?: number | undefined;
            fontFamily?: string | undefined;
            fontSize?: number | undefined;
            fontWeight?: number | undefined;
            fontStyle?: 'normal' | 'italic' | undefined;
            letterSpacing?: number | undefined;
            lineHeight?: number | undefined;
            color?: string | undefined;
            textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
            textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
          }
        >
      >;
      image: z.ZodOptional<
        z.ZodObject<
          {
            assetId: z.ZodString;
            /** Absent for bundled sample images. */
            s3Key: z.ZodOptional<z.ZodString>;
            url: z.ZodString;
            thumbUrl: z.ZodOptional<z.ZodString>;
            naturalWidth: z.ZodNumber;
            naturalHeight: z.ZodNumber;
            fit: z.ZodEnum<['cover', 'contain']>;
            focalPoint: z.ZodObject<
              {
                x: z.ZodNumber;
                y: z.ZodNumber;
              },
              'strict',
              z.ZodTypeAny,
              {
                x: number;
                y: number;
              },
              {
                x: number;
                y: number;
              }
            >;
            crop: z.ZodOptional<
              z.ZodObject<
                {
                  x: z.ZodNumber;
                  y: z.ZodNumber;
                  w: z.ZodNumber;
                  h: z.ZodNumber;
                },
                'strict',
                z.ZodTypeAny,
                {
                  x: number;
                  y: number;
                  w: number;
                  h: number;
                },
                {
                  x: number;
                  y: number;
                  w: number;
                  h: number;
                }
              >
            >;
            orientation: z.ZodEnum<['landscape', 'portrait', 'square']>;
            shape: z.ZodEnum<['rect', 'circle', 'arch', 'rounded', 'heart']>;
            /** May be empty in a draft; the submit checklist requires it. */
            alt: z.ZodString;
            filter: z.ZodOptional<
              z.ZodObject<
                {
                  brightness: z.ZodNumber;
                  contrast: z.ZodNumber;
                  grayscale: z.ZodNumber;
                },
                'strict',
                z.ZodTypeAny,
                {
                  brightness: number;
                  contrast: number;
                  grayscale: number;
                },
                {
                  brightness: number;
                  contrast: number;
                  grayscale: number;
                }
              >
            >;
          },
          'strict',
          z.ZodTypeAny,
          {
            assetId: string;
            url: string;
            naturalWidth: number;
            naturalHeight: number;
            fit: 'cover' | 'contain';
            focalPoint: {
              x: number;
              y: number;
            };
            orientation: 'landscape' | 'portrait' | 'square';
            shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
            alt: string;
            filter?:
              | {
                  brightness: number;
                  contrast: number;
                  grayscale: number;
                }
              | undefined;
            s3Key?: string | undefined;
            thumbUrl?: string | undefined;
            crop?:
              | {
                  x: number;
                  y: number;
                  w: number;
                  h: number;
                }
              | undefined;
          },
          {
            assetId: string;
            url: string;
            naturalWidth: number;
            naturalHeight: number;
            fit: 'cover' | 'contain';
            focalPoint: {
              x: number;
              y: number;
            };
            orientation: 'landscape' | 'portrait' | 'square';
            shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
            alt: string;
            filter?:
              | {
                  brightness: number;
                  contrast: number;
                  grayscale: number;
                }
              | undefined;
            s3Key?: string | undefined;
            thumbUrl?: string | undefined;
            crop?:
              | {
                  x: number;
                  y: number;
                  w: number;
                  h: number;
                }
              | undefined;
          }
        >
      >;
      button: z.ZodOptional<
        z.ZodObject<
          {
            label: z.ZodString;
            action: z.ZodEnum<['link', 'rsvp', 'calendar', 'map']>;
            /** Only for action "link": http(s), mailto:, tel: or an in-page "#anchor". */
            href: z.ZodOptional<z.ZodString>;
          },
          'strict',
          z.ZodTypeAny,
          {
            label: string;
            action: 'map' | 'rsvp' | 'link' | 'calendar';
            href?: string | undefined;
          },
          {
            label: string;
            action: 'map' | 'rsvp' | 'link' | 'calendar';
            href?: string | undefined;
          }
        >
      >;
      icon: z.ZodOptional<
        z.ZodObject<
          {
            /** Icon name resolved by the web app's icon set (e.g. "om", "crescent", "cake"). */
            name: z.ZodString;
          },
          'strict',
          z.ZodTypeAny,
          {
            name: string;
          },
          {
            name: string;
          }
        >
      >;
      layout: z.ZodObject<
        {
          x: z.ZodNumber;
          y: z.ZodNumber;
          w: z.ZodNumber;
          h: z.ZodNumber;
          z: z.ZodNumber;
          rotation: z.ZodNumber;
        } & {
          breakpoints: z.ZodOptional<
            z.ZodObject<
              {
                mobile: z.ZodOptional<
                  z.ZodObject<
                    {
                      x: z.ZodOptional<z.ZodNumber>;
                      y: z.ZodOptional<z.ZodNumber>;
                      w: z.ZodOptional<z.ZodNumber>;
                      h: z.ZodOptional<z.ZodNumber>;
                      z: z.ZodOptional<z.ZodNumber>;
                      rotation: z.ZodOptional<z.ZodNumber>;
                    },
                    'strict',
                    z.ZodTypeAny,
                    {
                      x?: number | undefined;
                      y?: number | undefined;
                      w?: number | undefined;
                      h?: number | undefined;
                      z?: number | undefined;
                      rotation?: number | undefined;
                    },
                    {
                      x?: number | undefined;
                      y?: number | undefined;
                      w?: number | undefined;
                      h?: number | undefined;
                      z?: number | undefined;
                      rotation?: number | undefined;
                    }
                  >
                >;
              },
              'strict',
              z.ZodTypeAny,
              {
                mobile?:
                  | {
                      x?: number | undefined;
                      y?: number | undefined;
                      w?: number | undefined;
                      h?: number | undefined;
                      z?: number | undefined;
                      rotation?: number | undefined;
                    }
                  | undefined;
              },
              {
                mobile?:
                  | {
                      x?: number | undefined;
                      y?: number | undefined;
                      w?: number | undefined;
                      h?: number | undefined;
                      z?: number | undefined;
                      rotation?: number | undefined;
                    }
                  | undefined;
              }
            >
          >;
        },
        'strict',
        z.ZodTypeAny,
        {
          x: number;
          y: number;
          w: number;
          h: number;
          z: number;
          rotation: number;
          breakpoints?:
            | {
                mobile?:
                  | {
                      x?: number | undefined;
                      y?: number | undefined;
                      w?: number | undefined;
                      h?: number | undefined;
                      z?: number | undefined;
                      rotation?: number | undefined;
                    }
                  | undefined;
              }
            | undefined;
        },
        {
          x: number;
          y: number;
          w: number;
          h: number;
          z: number;
          rotation: number;
          breakpoints?:
            | {
                mobile?:
                  | {
                      x?: number | undefined;
                      y?: number | undefined;
                      w?: number | undefined;
                      h?: number | undefined;
                      z?: number | undefined;
                      rotation?: number | undefined;
                    }
                  | undefined;
              }
            | undefined;
        }
      >;
      animation: z.ZodOptional<
        z.ZodObject<
          {
            type: z.ZodEnum<
              ['none', 'fadeIn', 'fadeUp', 'zoomIn', 'slideLeft', 'slideRight']
            >;
            delay: z.ZodNumber;
            duration: z.ZodNumber;
          },
          'strict',
          z.ZodTypeAny,
          {
            type: 'none' | 'fadeIn' | 'fadeUp' | 'zoomIn' | 'slideLeft' | 'slideRight';
            delay: number;
            duration: number;
          },
          {
            type: 'none' | 'fadeIn' | 'fadeUp' | 'zoomIn' | 'slideLeft' | 'slideRight';
            delay: number;
            duration: number;
          }
        >
      >;
      editable: z.ZodObject<
        {
          text: z.ZodBoolean;
          move: z.ZodBoolean;
          resize: z.ZodBoolean;
          delete: z.ZodBoolean;
        },
        'strict',
        z.ZodTypeAny,
        {
          text: boolean;
          move: boolean;
          resize: boolean;
          delete: boolean;
        },
        {
          text: boolean;
          move: boolean;
          resize: boolean;
          delete: boolean;
        }
      >;
    },
    'strict',
    z.ZodTypeAny,
    {
      id: string;
      kind: 'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon';
      layout: {
        x: number;
        y: number;
        w: number;
        h: number;
        z: number;
        rotation: number;
        breakpoints?:
          | {
              mobile?:
                | {
                    x?: number | undefined;
                    y?: number | undefined;
                    w?: number | undefined;
                    h?: number | undefined;
                    z?: number | undefined;
                    rotation?: number | undefined;
                  }
                | undefined;
            }
          | undefined;
      };
      editable: {
        text: boolean;
        move: boolean;
        resize: boolean;
        delete: boolean;
      };
      text?:
        | {
            value: string;
            richValue?: string | undefined;
            key?: string | undefined;
          }
        | undefined;
      image?:
        | {
            assetId: string;
            url: string;
            naturalWidth: number;
            naturalHeight: number;
            fit: 'cover' | 'contain';
            focalPoint: {
              x: number;
              y: number;
            };
            orientation: 'landscape' | 'portrait' | 'square';
            shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
            alt: string;
            filter?:
              | {
                  brightness: number;
                  contrast: number;
                  grayscale: number;
                }
              | undefined;
            s3Key?: string | undefined;
            thumbUrl?: string | undefined;
            crop?:
              | {
                  x: number;
                  y: number;
                  w: number;
                  h: number;
                }
              | undefined;
          }
        | undefined;
      button?:
        | {
            label: string;
            action: 'map' | 'rsvp' | 'link' | 'calendar';
            href?: string | undefined;
          }
        | undefined;
      icon?:
        | {
            name: string;
          }
        | undefined;
      slot?: string | undefined;
      style?:
        | {
            opacity?: number | undefined;
            fontFamily?: string | undefined;
            fontSize?: number | undefined;
            fontWeight?: number | undefined;
            fontStyle?: 'normal' | 'italic' | undefined;
            letterSpacing?: number | undefined;
            lineHeight?: number | undefined;
            color?: string | undefined;
            textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
            textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
          }
        | undefined;
      animation?:
        | {
            type: 'none' | 'fadeIn' | 'fadeUp' | 'zoomIn' | 'slideLeft' | 'slideRight';
            delay: number;
            duration: number;
          }
        | undefined;
    },
    {
      id: string;
      kind: 'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon';
      layout: {
        x: number;
        y: number;
        w: number;
        h: number;
        z: number;
        rotation: number;
        breakpoints?:
          | {
              mobile?:
                | {
                    x?: number | undefined;
                    y?: number | undefined;
                    w?: number | undefined;
                    h?: number | undefined;
                    z?: number | undefined;
                    rotation?: number | undefined;
                  }
                | undefined;
            }
          | undefined;
      };
      editable: {
        text: boolean;
        move: boolean;
        resize: boolean;
        delete: boolean;
      };
      text?:
        | {
            value: string;
            richValue?: string | undefined;
            key?: string | undefined;
          }
        | undefined;
      image?:
        | {
            assetId: string;
            url: string;
            naturalWidth: number;
            naturalHeight: number;
            fit: 'cover' | 'contain';
            focalPoint: {
              x: number;
              y: number;
            };
            orientation: 'landscape' | 'portrait' | 'square';
            shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
            alt: string;
            filter?:
              | {
                  brightness: number;
                  contrast: number;
                  grayscale: number;
                }
              | undefined;
            s3Key?: string | undefined;
            thumbUrl?: string | undefined;
            crop?:
              | {
                  x: number;
                  y: number;
                  w: number;
                  h: number;
                }
              | undefined;
          }
        | undefined;
      button?:
        | {
            label: string;
            action: 'map' | 'rsvp' | 'link' | 'calendar';
            href?: string | undefined;
          }
        | undefined;
      icon?:
        | {
            name: string;
          }
        | undefined;
      slot?: string | undefined;
      style?:
        | {
            opacity?: number | undefined;
            fontFamily?: string | undefined;
            fontSize?: number | undefined;
            fontWeight?: number | undefined;
            fontStyle?: 'normal' | 'italic' | undefined;
            letterSpacing?: number | undefined;
            lineHeight?: number | undefined;
            color?: string | undefined;
            textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
            textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
          }
        | undefined;
      animation?:
        | {
            type: 'none' | 'fadeIn' | 'fadeUp' | 'zoomIn' | 'slideLeft' | 'slideRight';
            delay: number;
            duration: number;
          }
        | undefined;
    }
  >,
  {
    id: string;
    kind: 'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon';
    layout: {
      x: number;
      y: number;
      w: number;
      h: number;
      z: number;
      rotation: number;
      breakpoints?:
        | {
            mobile?:
              | {
                  x?: number | undefined;
                  y?: number | undefined;
                  w?: number | undefined;
                  h?: number | undefined;
                  z?: number | undefined;
                  rotation?: number | undefined;
                }
              | undefined;
          }
        | undefined;
    };
    editable: {
      text: boolean;
      move: boolean;
      resize: boolean;
      delete: boolean;
    };
    text?:
      | {
          value: string;
          richValue?: string | undefined;
          key?: string | undefined;
        }
      | undefined;
    image?:
      | {
          assetId: string;
          url: string;
          naturalWidth: number;
          naturalHeight: number;
          fit: 'cover' | 'contain';
          focalPoint: {
            x: number;
            y: number;
          };
          orientation: 'landscape' | 'portrait' | 'square';
          shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
          alt: string;
          filter?:
            | {
                brightness: number;
                contrast: number;
                grayscale: number;
              }
            | undefined;
          s3Key?: string | undefined;
          thumbUrl?: string | undefined;
          crop?:
            | {
                x: number;
                y: number;
                w: number;
                h: number;
              }
            | undefined;
        }
      | undefined;
    button?:
      | {
          label: string;
          action: 'map' | 'rsvp' | 'link' | 'calendar';
          href?: string | undefined;
        }
      | undefined;
    icon?:
      | {
          name: string;
        }
      | undefined;
    slot?: string | undefined;
    style?:
      | {
          opacity?: number | undefined;
          fontFamily?: string | undefined;
          fontSize?: number | undefined;
          fontWeight?: number | undefined;
          fontStyle?: 'normal' | 'italic' | undefined;
          letterSpacing?: number | undefined;
          lineHeight?: number | undefined;
          color?: string | undefined;
          textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
          textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
        }
      | undefined;
    animation?:
      | {
          type: 'none' | 'fadeIn' | 'fadeUp' | 'zoomIn' | 'slideLeft' | 'slideRight';
          delay: number;
          duration: number;
        }
      | undefined;
  },
  {
    id: string;
    kind: 'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon';
    layout: {
      x: number;
      y: number;
      w: number;
      h: number;
      z: number;
      rotation: number;
      breakpoints?:
        | {
            mobile?:
              | {
                  x?: number | undefined;
                  y?: number | undefined;
                  w?: number | undefined;
                  h?: number | undefined;
                  z?: number | undefined;
                  rotation?: number | undefined;
                }
              | undefined;
          }
        | undefined;
    };
    editable: {
      text: boolean;
      move: boolean;
      resize: boolean;
      delete: boolean;
    };
    text?:
      | {
          value: string;
          richValue?: string | undefined;
          key?: string | undefined;
        }
      | undefined;
    image?:
      | {
          assetId: string;
          url: string;
          naturalWidth: number;
          naturalHeight: number;
          fit: 'cover' | 'contain';
          focalPoint: {
            x: number;
            y: number;
          };
          orientation: 'landscape' | 'portrait' | 'square';
          shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
          alt: string;
          filter?:
            | {
                brightness: number;
                contrast: number;
                grayscale: number;
              }
            | undefined;
          s3Key?: string | undefined;
          thumbUrl?: string | undefined;
          crop?:
            | {
                x: number;
                y: number;
                w: number;
                h: number;
              }
            | undefined;
        }
      | undefined;
    button?:
      | {
          label: string;
          action: 'map' | 'rsvp' | 'link' | 'calendar';
          href?: string | undefined;
        }
      | undefined;
    icon?:
      | {
          name: string;
        }
      | undefined;
    slot?: string | undefined;
    style?:
      | {
          opacity?: number | undefined;
          fontFamily?: string | undefined;
          fontSize?: number | undefined;
          fontWeight?: number | undefined;
          fontStyle?: 'normal' | 'italic' | undefined;
          letterSpacing?: number | undefined;
          lineHeight?: number | undefined;
          color?: string | undefined;
          textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
          textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
        }
      | undefined;
    animation?:
      | {
          type: 'none' | 'fadeIn' | 'fadeUp' | 'zoomIn' | 'slideLeft' | 'slideRight';
          delay: number;
          duration: number;
        }
      | undefined;
  }
>;
export type InvitationElement = z.infer<typeof ElementSchema>;
export declare const SectionBackgroundSchema: z.ZodEffects<
  z.ZodObject<
    {
      type: z.ZodEnum<['color', 'image', 'gradient']>;
      /** color: hex. image: asset URL. gradient: a CSS *-gradient(...) expression (no url()). */
      value: z.ZodString;
      overlayOpacity: z.ZodNumber;
    },
    'strict',
    z.ZodTypeAny,
    {
      value: string;
      type: 'image' | 'color' | 'gradient';
      overlayOpacity: number;
    },
    {
      value: string;
      type: 'image' | 'color' | 'gradient';
      overlayOpacity: number;
    }
  >,
  {
    value: string;
    type: 'image' | 'color' | 'gradient';
    overlayOpacity: number;
  },
  {
    value: string;
    type: 'image' | 'color' | 'gradient';
    overlayOpacity: number;
  }
>;
export type SectionBackground = z.infer<typeof SectionBackgroundSchema>;
export declare const SectionSchema: z.ZodObject<
  {
    id: z.ZodString;
    type: z.ZodEnum<
      [
        'hero',
        'couple',
        'story',
        'eventDetails',
        'countdown',
        'schedule',
        'gallery',
        'venue',
        'familyList',
        'hostMessage',
        'rsvp',
        'gifts',
        'video',
        'dressCode',
        'footer',
        'custom',
      ]
    >;
    visible: z.ZodBoolean;
    locked: z.ZodOptional<z.ZodBoolean>;
    layoutVariant: z.ZodString;
    /** Section box width / height. Percent layouts are resolved against this box. */
    aspectRatio: z.ZodNumber;
    mobileAspectRatio: z.ZodOptional<z.ZodNumber>;
    background: z.ZodEffects<
      z.ZodObject<
        {
          type: z.ZodEnum<['color', 'image', 'gradient']>;
          /** color: hex. image: asset URL. gradient: a CSS *-gradient(...) expression (no url()). */
          value: z.ZodString;
          overlayOpacity: z.ZodNumber;
        },
        'strict',
        z.ZodTypeAny,
        {
          value: string;
          type: 'image' | 'color' | 'gradient';
          overlayOpacity: number;
        },
        {
          value: string;
          type: 'image' | 'color' | 'gradient';
          overlayOpacity: number;
        }
      >,
      {
        value: string;
        type: 'image' | 'color' | 'gradient';
        overlayOpacity: number;
      },
      {
        value: string;
        type: 'image' | 'color' | 'gradient';
        overlayOpacity: number;
      }
    >;
    elements: z.ZodArray<
      z.ZodEffects<
        z.ZodObject<
          {
            id: z.ZodString;
            kind: z.ZodEnum<
              ['text', 'image', 'button', 'divider', 'icon', 'map', 'countdown']
            >;
            /** Stable template-defined slot name (e.g. "hero.title"); the manifest locks elements by slot. */
            slot: z.ZodOptional<z.ZodString>;
            text: z.ZodOptional<
              z.ZodObject<
                {
                  value: z.ZodString;
                  /** Sanitised HTML subset. Sanitisation is enforced server-side on write. */
                  richValue: z.ZodOptional<z.ZodString>;
                  /** Binding key, e.g. "eventData.date": the renderer fills this text from eventData. */
                  key: z.ZodOptional<z.ZodString>;
                },
                'strict',
                z.ZodTypeAny,
                {
                  value: string;
                  richValue?: string | undefined;
                  key?: string | undefined;
                },
                {
                  value: string;
                  richValue?: string | undefined;
                  key?: string | undefined;
                }
              >
            >;
            style: z.ZodOptional<
              z.ZodObject<
                {
                  fontFamily: z.ZodOptional<z.ZodString>;
                  fontSize: z.ZodOptional<z.ZodNumber>;
                  fontWeight: z.ZodOptional<z.ZodNumber>;
                  fontStyle: z.ZodOptional<z.ZodEnum<['normal', 'italic']>>;
                  letterSpacing: z.ZodOptional<z.ZodNumber>;
                  lineHeight: z.ZodOptional<z.ZodNumber>;
                  color: z.ZodOptional<z.ZodString>;
                  textAlign: z.ZodOptional<
                    z.ZodEnum<['left', 'center', 'right', 'justify']>
                  >;
                  textTransform: z.ZodOptional<
                    z.ZodEnum<['none', 'uppercase', 'lowercase', 'capitalize']>
                  >;
                  opacity: z.ZodOptional<z.ZodNumber>;
                },
                'strict',
                z.ZodTypeAny,
                {
                  opacity?: number | undefined;
                  fontFamily?: string | undefined;
                  fontSize?: number | undefined;
                  fontWeight?: number | undefined;
                  fontStyle?: 'normal' | 'italic' | undefined;
                  letterSpacing?: number | undefined;
                  lineHeight?: number | undefined;
                  color?: string | undefined;
                  textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
                  textTransform?:
                    'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
                },
                {
                  opacity?: number | undefined;
                  fontFamily?: string | undefined;
                  fontSize?: number | undefined;
                  fontWeight?: number | undefined;
                  fontStyle?: 'normal' | 'italic' | undefined;
                  letterSpacing?: number | undefined;
                  lineHeight?: number | undefined;
                  color?: string | undefined;
                  textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
                  textTransform?:
                    'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
                }
              >
            >;
            image: z.ZodOptional<
              z.ZodObject<
                {
                  assetId: z.ZodString;
                  /** Absent for bundled sample images. */
                  s3Key: z.ZodOptional<z.ZodString>;
                  url: z.ZodString;
                  thumbUrl: z.ZodOptional<z.ZodString>;
                  naturalWidth: z.ZodNumber;
                  naturalHeight: z.ZodNumber;
                  fit: z.ZodEnum<['cover', 'contain']>;
                  focalPoint: z.ZodObject<
                    {
                      x: z.ZodNumber;
                      y: z.ZodNumber;
                    },
                    'strict',
                    z.ZodTypeAny,
                    {
                      x: number;
                      y: number;
                    },
                    {
                      x: number;
                      y: number;
                    }
                  >;
                  crop: z.ZodOptional<
                    z.ZodObject<
                      {
                        x: z.ZodNumber;
                        y: z.ZodNumber;
                        w: z.ZodNumber;
                        h: z.ZodNumber;
                      },
                      'strict',
                      z.ZodTypeAny,
                      {
                        x: number;
                        y: number;
                        w: number;
                        h: number;
                      },
                      {
                        x: number;
                        y: number;
                        w: number;
                        h: number;
                      }
                    >
                  >;
                  orientation: z.ZodEnum<['landscape', 'portrait', 'square']>;
                  shape: z.ZodEnum<['rect', 'circle', 'arch', 'rounded', 'heart']>;
                  /** May be empty in a draft; the submit checklist requires it. */
                  alt: z.ZodString;
                  filter: z.ZodOptional<
                    z.ZodObject<
                      {
                        brightness: z.ZodNumber;
                        contrast: z.ZodNumber;
                        grayscale: z.ZodNumber;
                      },
                      'strict',
                      z.ZodTypeAny,
                      {
                        brightness: number;
                        contrast: number;
                        grayscale: number;
                      },
                      {
                        brightness: number;
                        contrast: number;
                        grayscale: number;
                      }
                    >
                  >;
                },
                'strict',
                z.ZodTypeAny,
                {
                  assetId: string;
                  url: string;
                  naturalWidth: number;
                  naturalHeight: number;
                  fit: 'cover' | 'contain';
                  focalPoint: {
                    x: number;
                    y: number;
                  };
                  orientation: 'landscape' | 'portrait' | 'square';
                  shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
                  alt: string;
                  filter?:
                    | {
                        brightness: number;
                        contrast: number;
                        grayscale: number;
                      }
                    | undefined;
                  s3Key?: string | undefined;
                  thumbUrl?: string | undefined;
                  crop?:
                    | {
                        x: number;
                        y: number;
                        w: number;
                        h: number;
                      }
                    | undefined;
                },
                {
                  assetId: string;
                  url: string;
                  naturalWidth: number;
                  naturalHeight: number;
                  fit: 'cover' | 'contain';
                  focalPoint: {
                    x: number;
                    y: number;
                  };
                  orientation: 'landscape' | 'portrait' | 'square';
                  shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
                  alt: string;
                  filter?:
                    | {
                        brightness: number;
                        contrast: number;
                        grayscale: number;
                      }
                    | undefined;
                  s3Key?: string | undefined;
                  thumbUrl?: string | undefined;
                  crop?:
                    | {
                        x: number;
                        y: number;
                        w: number;
                        h: number;
                      }
                    | undefined;
                }
              >
            >;
            button: z.ZodOptional<
              z.ZodObject<
                {
                  label: z.ZodString;
                  action: z.ZodEnum<['link', 'rsvp', 'calendar', 'map']>;
                  /** Only for action "link": http(s), mailto:, tel: or an in-page "#anchor". */
                  href: z.ZodOptional<z.ZodString>;
                },
                'strict',
                z.ZodTypeAny,
                {
                  label: string;
                  action: 'map' | 'rsvp' | 'link' | 'calendar';
                  href?: string | undefined;
                },
                {
                  label: string;
                  action: 'map' | 'rsvp' | 'link' | 'calendar';
                  href?: string | undefined;
                }
              >
            >;
            icon: z.ZodOptional<
              z.ZodObject<
                {
                  /** Icon name resolved by the web app's icon set (e.g. "om", "crescent", "cake"). */
                  name: z.ZodString;
                },
                'strict',
                z.ZodTypeAny,
                {
                  name: string;
                },
                {
                  name: string;
                }
              >
            >;
            layout: z.ZodObject<
              {
                x: z.ZodNumber;
                y: z.ZodNumber;
                w: z.ZodNumber;
                h: z.ZodNumber;
                z: z.ZodNumber;
                rotation: z.ZodNumber;
              } & {
                breakpoints: z.ZodOptional<
                  z.ZodObject<
                    {
                      mobile: z.ZodOptional<
                        z.ZodObject<
                          {
                            x: z.ZodOptional<z.ZodNumber>;
                            y: z.ZodOptional<z.ZodNumber>;
                            w: z.ZodOptional<z.ZodNumber>;
                            h: z.ZodOptional<z.ZodNumber>;
                            z: z.ZodOptional<z.ZodNumber>;
                            rotation: z.ZodOptional<z.ZodNumber>;
                          },
                          'strict',
                          z.ZodTypeAny,
                          {
                            x?: number | undefined;
                            y?: number | undefined;
                            w?: number | undefined;
                            h?: number | undefined;
                            z?: number | undefined;
                            rotation?: number | undefined;
                          },
                          {
                            x?: number | undefined;
                            y?: number | undefined;
                            w?: number | undefined;
                            h?: number | undefined;
                            z?: number | undefined;
                            rotation?: number | undefined;
                          }
                        >
                      >;
                    },
                    'strict',
                    z.ZodTypeAny,
                    {
                      mobile?:
                        | {
                            x?: number | undefined;
                            y?: number | undefined;
                            w?: number | undefined;
                            h?: number | undefined;
                            z?: number | undefined;
                            rotation?: number | undefined;
                          }
                        | undefined;
                    },
                    {
                      mobile?:
                        | {
                            x?: number | undefined;
                            y?: number | undefined;
                            w?: number | undefined;
                            h?: number | undefined;
                            z?: number | undefined;
                            rotation?: number | undefined;
                          }
                        | undefined;
                    }
                  >
                >;
              },
              'strict',
              z.ZodTypeAny,
              {
                x: number;
                y: number;
                w: number;
                h: number;
                z: number;
                rotation: number;
                breakpoints?:
                  | {
                      mobile?:
                        | {
                            x?: number | undefined;
                            y?: number | undefined;
                            w?: number | undefined;
                            h?: number | undefined;
                            z?: number | undefined;
                            rotation?: number | undefined;
                          }
                        | undefined;
                    }
                  | undefined;
              },
              {
                x: number;
                y: number;
                w: number;
                h: number;
                z: number;
                rotation: number;
                breakpoints?:
                  | {
                      mobile?:
                        | {
                            x?: number | undefined;
                            y?: number | undefined;
                            w?: number | undefined;
                            h?: number | undefined;
                            z?: number | undefined;
                            rotation?: number | undefined;
                          }
                        | undefined;
                    }
                  | undefined;
              }
            >;
            animation: z.ZodOptional<
              z.ZodObject<
                {
                  type: z.ZodEnum<
                    ['none', 'fadeIn', 'fadeUp', 'zoomIn', 'slideLeft', 'slideRight']
                  >;
                  delay: z.ZodNumber;
                  duration: z.ZodNumber;
                },
                'strict',
                z.ZodTypeAny,
                {
                  type:
                    'none' | 'fadeIn' | 'fadeUp' | 'zoomIn' | 'slideLeft' | 'slideRight';
                  delay: number;
                  duration: number;
                },
                {
                  type:
                    'none' | 'fadeIn' | 'fadeUp' | 'zoomIn' | 'slideLeft' | 'slideRight';
                  delay: number;
                  duration: number;
                }
              >
            >;
            editable: z.ZodObject<
              {
                text: z.ZodBoolean;
                move: z.ZodBoolean;
                resize: z.ZodBoolean;
                delete: z.ZodBoolean;
              },
              'strict',
              z.ZodTypeAny,
              {
                text: boolean;
                move: boolean;
                resize: boolean;
                delete: boolean;
              },
              {
                text: boolean;
                move: boolean;
                resize: boolean;
                delete: boolean;
              }
            >;
          },
          'strict',
          z.ZodTypeAny,
          {
            id: string;
            kind: 'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon';
            layout: {
              x: number;
              y: number;
              w: number;
              h: number;
              z: number;
              rotation: number;
              breakpoints?:
                | {
                    mobile?:
                      | {
                          x?: number | undefined;
                          y?: number | undefined;
                          w?: number | undefined;
                          h?: number | undefined;
                          z?: number | undefined;
                          rotation?: number | undefined;
                        }
                      | undefined;
                  }
                | undefined;
            };
            editable: {
              text: boolean;
              move: boolean;
              resize: boolean;
              delete: boolean;
            };
            text?:
              | {
                  value: string;
                  richValue?: string | undefined;
                  key?: string | undefined;
                }
              | undefined;
            image?:
              | {
                  assetId: string;
                  url: string;
                  naturalWidth: number;
                  naturalHeight: number;
                  fit: 'cover' | 'contain';
                  focalPoint: {
                    x: number;
                    y: number;
                  };
                  orientation: 'landscape' | 'portrait' | 'square';
                  shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
                  alt: string;
                  filter?:
                    | {
                        brightness: number;
                        contrast: number;
                        grayscale: number;
                      }
                    | undefined;
                  s3Key?: string | undefined;
                  thumbUrl?: string | undefined;
                  crop?:
                    | {
                        x: number;
                        y: number;
                        w: number;
                        h: number;
                      }
                    | undefined;
                }
              | undefined;
            button?:
              | {
                  label: string;
                  action: 'map' | 'rsvp' | 'link' | 'calendar';
                  href?: string | undefined;
                }
              | undefined;
            icon?:
              | {
                  name: string;
                }
              | undefined;
            slot?: string | undefined;
            style?:
              | {
                  opacity?: number | undefined;
                  fontFamily?: string | undefined;
                  fontSize?: number | undefined;
                  fontWeight?: number | undefined;
                  fontStyle?: 'normal' | 'italic' | undefined;
                  letterSpacing?: number | undefined;
                  lineHeight?: number | undefined;
                  color?: string | undefined;
                  textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
                  textTransform?:
                    'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
                }
              | undefined;
            animation?:
              | {
                  type:
                    'none' | 'fadeIn' | 'fadeUp' | 'zoomIn' | 'slideLeft' | 'slideRight';
                  delay: number;
                  duration: number;
                }
              | undefined;
          },
          {
            id: string;
            kind: 'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon';
            layout: {
              x: number;
              y: number;
              w: number;
              h: number;
              z: number;
              rotation: number;
              breakpoints?:
                | {
                    mobile?:
                      | {
                          x?: number | undefined;
                          y?: number | undefined;
                          w?: number | undefined;
                          h?: number | undefined;
                          z?: number | undefined;
                          rotation?: number | undefined;
                        }
                      | undefined;
                  }
                | undefined;
            };
            editable: {
              text: boolean;
              move: boolean;
              resize: boolean;
              delete: boolean;
            };
            text?:
              | {
                  value: string;
                  richValue?: string | undefined;
                  key?: string | undefined;
                }
              | undefined;
            image?:
              | {
                  assetId: string;
                  url: string;
                  naturalWidth: number;
                  naturalHeight: number;
                  fit: 'cover' | 'contain';
                  focalPoint: {
                    x: number;
                    y: number;
                  };
                  orientation: 'landscape' | 'portrait' | 'square';
                  shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
                  alt: string;
                  filter?:
                    | {
                        brightness: number;
                        contrast: number;
                        grayscale: number;
                      }
                    | undefined;
                  s3Key?: string | undefined;
                  thumbUrl?: string | undefined;
                  crop?:
                    | {
                        x: number;
                        y: number;
                        w: number;
                        h: number;
                      }
                    | undefined;
                }
              | undefined;
            button?:
              | {
                  label: string;
                  action: 'map' | 'rsvp' | 'link' | 'calendar';
                  href?: string | undefined;
                }
              | undefined;
            icon?:
              | {
                  name: string;
                }
              | undefined;
            slot?: string | undefined;
            style?:
              | {
                  opacity?: number | undefined;
                  fontFamily?: string | undefined;
                  fontSize?: number | undefined;
                  fontWeight?: number | undefined;
                  fontStyle?: 'normal' | 'italic' | undefined;
                  letterSpacing?: number | undefined;
                  lineHeight?: number | undefined;
                  color?: string | undefined;
                  textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
                  textTransform?:
                    'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
                }
              | undefined;
            animation?:
              | {
                  type:
                    'none' | 'fadeIn' | 'fadeUp' | 'zoomIn' | 'slideLeft' | 'slideRight';
                  delay: number;
                  duration: number;
                }
              | undefined;
          }
        >,
        {
          id: string;
          kind: 'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon';
          layout: {
            x: number;
            y: number;
            w: number;
            h: number;
            z: number;
            rotation: number;
            breakpoints?:
              | {
                  mobile?:
                    | {
                        x?: number | undefined;
                        y?: number | undefined;
                        w?: number | undefined;
                        h?: number | undefined;
                        z?: number | undefined;
                        rotation?: number | undefined;
                      }
                    | undefined;
                }
              | undefined;
          };
          editable: {
            text: boolean;
            move: boolean;
            resize: boolean;
            delete: boolean;
          };
          text?:
            | {
                value: string;
                richValue?: string | undefined;
                key?: string | undefined;
              }
            | undefined;
          image?:
            | {
                assetId: string;
                url: string;
                naturalWidth: number;
                naturalHeight: number;
                fit: 'cover' | 'contain';
                focalPoint: {
                  x: number;
                  y: number;
                };
                orientation: 'landscape' | 'portrait' | 'square';
                shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
                alt: string;
                filter?:
                  | {
                      brightness: number;
                      contrast: number;
                      grayscale: number;
                    }
                  | undefined;
                s3Key?: string | undefined;
                thumbUrl?: string | undefined;
                crop?:
                  | {
                      x: number;
                      y: number;
                      w: number;
                      h: number;
                    }
                  | undefined;
              }
            | undefined;
          button?:
            | {
                label: string;
                action: 'map' | 'rsvp' | 'link' | 'calendar';
                href?: string | undefined;
              }
            | undefined;
          icon?:
            | {
                name: string;
              }
            | undefined;
          slot?: string | undefined;
          style?:
            | {
                opacity?: number | undefined;
                fontFamily?: string | undefined;
                fontSize?: number | undefined;
                fontWeight?: number | undefined;
                fontStyle?: 'normal' | 'italic' | undefined;
                letterSpacing?: number | undefined;
                lineHeight?: number | undefined;
                color?: string | undefined;
                textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
                textTransform?:
                  'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
              }
            | undefined;
          animation?:
            | {
                type:
                  'none' | 'fadeIn' | 'fadeUp' | 'zoomIn' | 'slideLeft' | 'slideRight';
                delay: number;
                duration: number;
              }
            | undefined;
        },
        {
          id: string;
          kind: 'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon';
          layout: {
            x: number;
            y: number;
            w: number;
            h: number;
            z: number;
            rotation: number;
            breakpoints?:
              | {
                  mobile?:
                    | {
                        x?: number | undefined;
                        y?: number | undefined;
                        w?: number | undefined;
                        h?: number | undefined;
                        z?: number | undefined;
                        rotation?: number | undefined;
                      }
                    | undefined;
                }
              | undefined;
          };
          editable: {
            text: boolean;
            move: boolean;
            resize: boolean;
            delete: boolean;
          };
          text?:
            | {
                value: string;
                richValue?: string | undefined;
                key?: string | undefined;
              }
            | undefined;
          image?:
            | {
                assetId: string;
                url: string;
                naturalWidth: number;
                naturalHeight: number;
                fit: 'cover' | 'contain';
                focalPoint: {
                  x: number;
                  y: number;
                };
                orientation: 'landscape' | 'portrait' | 'square';
                shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
                alt: string;
                filter?:
                  | {
                      brightness: number;
                      contrast: number;
                      grayscale: number;
                    }
                  | undefined;
                s3Key?: string | undefined;
                thumbUrl?: string | undefined;
                crop?:
                  | {
                      x: number;
                      y: number;
                      w: number;
                      h: number;
                    }
                  | undefined;
              }
            | undefined;
          button?:
            | {
                label: string;
                action: 'map' | 'rsvp' | 'link' | 'calendar';
                href?: string | undefined;
              }
            | undefined;
          icon?:
            | {
                name: string;
              }
            | undefined;
          slot?: string | undefined;
          style?:
            | {
                opacity?: number | undefined;
                fontFamily?: string | undefined;
                fontSize?: number | undefined;
                fontWeight?: number | undefined;
                fontStyle?: 'normal' | 'italic' | undefined;
                letterSpacing?: number | undefined;
                lineHeight?: number | undefined;
                color?: string | undefined;
                textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
                textTransform?:
                  'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
              }
            | undefined;
          animation?:
            | {
                type:
                  'none' | 'fadeIn' | 'fadeUp' | 'zoomIn' | 'slideLeft' | 'slideRight';
                delay: number;
                duration: number;
              }
            | undefined;
        }
      >,
      'many'
    >;
  },
  'strict',
  z.ZodTypeAny,
  {
    type:
      | 'hero'
      | 'couple'
      | 'story'
      | 'eventDetails'
      | 'countdown'
      | 'schedule'
      | 'gallery'
      | 'venue'
      | 'familyList'
      | 'hostMessage'
      | 'rsvp'
      | 'gifts'
      | 'video'
      | 'dressCode'
      | 'footer'
      | 'custom';
    background: {
      value: string;
      type: 'image' | 'color' | 'gradient';
      overlayOpacity: number;
    };
    id: string;
    visible: boolean;
    layoutVariant: string;
    aspectRatio: number;
    elements: {
      id: string;
      kind: 'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon';
      layout: {
        x: number;
        y: number;
        w: number;
        h: number;
        z: number;
        rotation: number;
        breakpoints?:
          | {
              mobile?:
                | {
                    x?: number | undefined;
                    y?: number | undefined;
                    w?: number | undefined;
                    h?: number | undefined;
                    z?: number | undefined;
                    rotation?: number | undefined;
                  }
                | undefined;
            }
          | undefined;
      };
      editable: {
        text: boolean;
        move: boolean;
        resize: boolean;
        delete: boolean;
      };
      text?:
        | {
            value: string;
            richValue?: string | undefined;
            key?: string | undefined;
          }
        | undefined;
      image?:
        | {
            assetId: string;
            url: string;
            naturalWidth: number;
            naturalHeight: number;
            fit: 'cover' | 'contain';
            focalPoint: {
              x: number;
              y: number;
            };
            orientation: 'landscape' | 'portrait' | 'square';
            shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
            alt: string;
            filter?:
              | {
                  brightness: number;
                  contrast: number;
                  grayscale: number;
                }
              | undefined;
            s3Key?: string | undefined;
            thumbUrl?: string | undefined;
            crop?:
              | {
                  x: number;
                  y: number;
                  w: number;
                  h: number;
                }
              | undefined;
          }
        | undefined;
      button?:
        | {
            label: string;
            action: 'map' | 'rsvp' | 'link' | 'calendar';
            href?: string | undefined;
          }
        | undefined;
      icon?:
        | {
            name: string;
          }
        | undefined;
      slot?: string | undefined;
      style?:
        | {
            opacity?: number | undefined;
            fontFamily?: string | undefined;
            fontSize?: number | undefined;
            fontWeight?: number | undefined;
            fontStyle?: 'normal' | 'italic' | undefined;
            letterSpacing?: number | undefined;
            lineHeight?: number | undefined;
            color?: string | undefined;
            textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
            textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
          }
        | undefined;
      animation?:
        | {
            type: 'none' | 'fadeIn' | 'fadeUp' | 'zoomIn' | 'slideLeft' | 'slideRight';
            delay: number;
            duration: number;
          }
        | undefined;
    }[];
    locked?: boolean | undefined;
    mobileAspectRatio?: number | undefined;
  },
  {
    type:
      | 'hero'
      | 'couple'
      | 'story'
      | 'eventDetails'
      | 'countdown'
      | 'schedule'
      | 'gallery'
      | 'venue'
      | 'familyList'
      | 'hostMessage'
      | 'rsvp'
      | 'gifts'
      | 'video'
      | 'dressCode'
      | 'footer'
      | 'custom';
    background: {
      value: string;
      type: 'image' | 'color' | 'gradient';
      overlayOpacity: number;
    };
    id: string;
    visible: boolean;
    layoutVariant: string;
    aspectRatio: number;
    elements: {
      id: string;
      kind: 'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon';
      layout: {
        x: number;
        y: number;
        w: number;
        h: number;
        z: number;
        rotation: number;
        breakpoints?:
          | {
              mobile?:
                | {
                    x?: number | undefined;
                    y?: number | undefined;
                    w?: number | undefined;
                    h?: number | undefined;
                    z?: number | undefined;
                    rotation?: number | undefined;
                  }
                | undefined;
            }
          | undefined;
      };
      editable: {
        text: boolean;
        move: boolean;
        resize: boolean;
        delete: boolean;
      };
      text?:
        | {
            value: string;
            richValue?: string | undefined;
            key?: string | undefined;
          }
        | undefined;
      image?:
        | {
            assetId: string;
            url: string;
            naturalWidth: number;
            naturalHeight: number;
            fit: 'cover' | 'contain';
            focalPoint: {
              x: number;
              y: number;
            };
            orientation: 'landscape' | 'portrait' | 'square';
            shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
            alt: string;
            filter?:
              | {
                  brightness: number;
                  contrast: number;
                  grayscale: number;
                }
              | undefined;
            s3Key?: string | undefined;
            thumbUrl?: string | undefined;
            crop?:
              | {
                  x: number;
                  y: number;
                  w: number;
                  h: number;
                }
              | undefined;
          }
        | undefined;
      button?:
        | {
            label: string;
            action: 'map' | 'rsvp' | 'link' | 'calendar';
            href?: string | undefined;
          }
        | undefined;
      icon?:
        | {
            name: string;
          }
        | undefined;
      slot?: string | undefined;
      style?:
        | {
            opacity?: number | undefined;
            fontFamily?: string | undefined;
            fontSize?: number | undefined;
            fontWeight?: number | undefined;
            fontStyle?: 'normal' | 'italic' | undefined;
            letterSpacing?: number | undefined;
            lineHeight?: number | undefined;
            color?: string | undefined;
            textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
            textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
          }
        | undefined;
      animation?:
        | {
            type: 'none' | 'fadeIn' | 'fadeUp' | 'zoomIn' | 'slideLeft' | 'slideRight';
            delay: number;
            duration: number;
          }
        | undefined;
    }[];
    locked?: boolean | undefined;
    mobileAspectRatio?: number | undefined;
  }
>;
export type Section = z.infer<typeof SectionSchema>;
export declare const EventDataSchema: z.ZodObject<
  {
    hosts: z.ZodArray<
      z.ZodObject<
        {
          name: z.ZodString;
          role: z.ZodOptional<z.ZodString>;
        },
        'strict',
        z.ZodTypeAny,
        {
          name: string;
          role?: string | undefined;
        },
        {
          name: string;
          role?: string | undefined;
        }
      >,
      'many'
    >;
    date: z.ZodOptional<z.ZodString>;
    time: z.ZodOptional<z.ZodString>;
    /** IANA time zone, e.g. "Asia/Kolkata". */
    timezone: z.ZodOptional<z.ZodString>;
    venue: z.ZodOptional<
      z.ZodObject<
        {
          name: z.ZodString;
          address: z.ZodString;
          lat: z.ZodOptional<z.ZodNumber>;
          lng: z.ZodOptional<z.ZodNumber>;
          mapUrl: z.ZodOptional<z.ZodString>;
        },
        'strict',
        z.ZodTypeAny,
        {
          name: string;
          address: string;
          lat?: number | undefined;
          lng?: number | undefined;
          mapUrl?: string | undefined;
        },
        {
          name: string;
          address: string;
          lat?: number | undefined;
          lng?: number | undefined;
          mapUrl?: string | undefined;
        }
      >
    >;
    schedule: z.ZodArray<
      z.ZodObject<
        {
          id: z.ZodString;
          title: z.ZodString;
          time: z.ZodString;
          location: z.ZodOptional<z.ZodString>;
          description: z.ZodOptional<z.ZodString>;
        },
        'strict',
        z.ZodTypeAny,
        {
          id: string;
          time: string;
          title: string;
          location?: string | undefined;
          description?: string | undefined;
        },
        {
          id: string;
          time: string;
          title: string;
          location?: string | undefined;
          description?: string | undefined;
        }
      >,
      'many'
    >;
    rsvp: z.ZodObject<
      {
        enabled: z.ZodBoolean;
        deadline: z.ZodOptional<z.ZodString>;
        fields: z.ZodArray<
          z.ZodEnum<
            ['name', 'email', 'phone', 'attending', 'guests', 'dietary', 'message']
          >,
          'many'
        >;
      },
      'strict',
      z.ZodTypeAny,
      {
        enabled: boolean;
        fields: (
          'message' | 'name' | 'email' | 'phone' | 'attending' | 'guests' | 'dietary'
        )[];
        deadline?: string | undefined;
      },
      {
        enabled: boolean;
        fields: (
          'message' | 'name' | 'email' | 'phone' | 'attending' | 'guests' | 'dietary'
        )[];
        deadline?: string | undefined;
      }
    >;
  },
  'strict',
  z.ZodTypeAny,
  {
    schedule: {
      id: string;
      time: string;
      title: string;
      location?: string | undefined;
      description?: string | undefined;
    }[];
    rsvp: {
      enabled: boolean;
      fields: (
        'message' | 'name' | 'email' | 'phone' | 'attending' | 'guests' | 'dietary'
      )[];
      deadline?: string | undefined;
    };
    hosts: {
      name: string;
      role?: string | undefined;
    }[];
    venue?:
      | {
          name: string;
          address: string;
          lat?: number | undefined;
          lng?: number | undefined;
          mapUrl?: string | undefined;
        }
      | undefined;
    date?: string | undefined;
    time?: string | undefined;
    timezone?: string | undefined;
  },
  {
    schedule: {
      id: string;
      time: string;
      title: string;
      location?: string | undefined;
      description?: string | undefined;
    }[];
    rsvp: {
      enabled: boolean;
      fields: (
        'message' | 'name' | 'email' | 'phone' | 'attending' | 'guests' | 'dietary'
      )[];
      deadline?: string | undefined;
    };
    hosts: {
      name: string;
      role?: string | undefined;
    }[];
    venue?:
      | {
          name: string;
          address: string;
          lat?: number | undefined;
          lng?: number | undefined;
          mapUrl?: string | undefined;
        }
      | undefined;
    date?: string | undefined;
    time?: string | undefined;
    timezone?: string | undefined;
  }
>;
export type EventData = z.infer<typeof EventDataSchema>;
export declare const MetaSchema: z.ZodObject<
  {
    draftId: z.ZodString;
    eventType: z.ZodEnum<
      [
        'wedding',
        'engagement',
        'birthday',
        'anniversary',
        'bride-to-be',
        'groom-to-be',
        'baby-shower',
        'gender-reveal',
        'naming-ceremony',
        'housewarming',
        'religious-ceremony',
        'graduation',
        'retirement',
        'corporate-event',
        'party-get-together',
      ]
    >;
    /** e.g. "wedding-01". Must equal `${eventType}-0${templateNo}`. */
    templateId: z.ZodString;
    templateNo: z.ZodUnion<[z.ZodLiteral<1>, z.ZodLiteral<2>]>;
    title: z.ZodString;
    language: z.ZodString;
    direction: z.ZodEnum<['ltr', 'rtl']>;
    createdAt: z.ZodString;
    updatedAt: z.ZodString;
    lastSavedLocalAt: z.ZodOptional<z.ZodString>;
  },
  'strict',
  z.ZodTypeAny,
  {
    title: string;
    draftId: string;
    eventType:
      | 'wedding'
      | 'engagement'
      | 'birthday'
      | 'anniversary'
      | 'bride-to-be'
      | 'groom-to-be'
      | 'baby-shower'
      | 'gender-reveal'
      | 'naming-ceremony'
      | 'housewarming'
      | 'religious-ceremony'
      | 'graduation'
      | 'retirement'
      | 'corporate-event'
      | 'party-get-together';
    templateId: string;
    templateNo: 1 | 2;
    language: string;
    direction: 'ltr' | 'rtl';
    createdAt: string;
    updatedAt: string;
    lastSavedLocalAt?: string | undefined;
  },
  {
    title: string;
    draftId: string;
    eventType:
      | 'wedding'
      | 'engagement'
      | 'birthday'
      | 'anniversary'
      | 'bride-to-be'
      | 'groom-to-be'
      | 'baby-shower'
      | 'gender-reveal'
      | 'naming-ceremony'
      | 'housewarming'
      | 'religious-ceremony'
      | 'graduation'
      | 'retirement'
      | 'corporate-event'
      | 'party-get-together';
    templateId: string;
    templateNo: 1 | 2;
    language: string;
    direction: 'ltr' | 'rtl';
    createdAt: string;
    updatedAt: string;
    lastSavedLocalAt?: string | undefined;
  }
>;
export type Meta = z.infer<typeof MetaSchema>;
export declare const MusicSchema: z.ZodObject<
  {
    assetId: z.ZodString;
    url: z.ZodString;
    title: z.ZodOptional<z.ZodString>;
    loop: z.ZodBoolean;
  },
  'strict',
  z.ZodTypeAny,
  {
    assetId: string;
    url: string;
    loop: boolean;
    title?: string | undefined;
  },
  {
    assetId: string;
    url: string;
    loop: boolean;
    title?: string | undefined;
  }
>;
export type Music = z.infer<typeof MusicSchema>;
export declare const SeoSchema: z.ZodObject<
  {
    ogTitle: z.ZodOptional<z.ZodString>;
    ogDescription: z.ZodOptional<z.ZodString>;
    ogImage: z.ZodOptional<
      z.ZodObject<
        {
          assetId: z.ZodString;
          url: z.ZodString;
        },
        'strict',
        z.ZodTypeAny,
        {
          assetId: string;
          url: string;
        },
        {
          assetId: string;
          url: string;
        }
      >
    >;
  },
  'strict',
  z.ZodTypeAny,
  {
    ogTitle?: string | undefined;
    ogDescription?: string | undefined;
    ogImage?:
      | {
          assetId: string;
          url: string;
        }
      | undefined;
  },
  {
    ogTitle?: string | undefined;
    ogDescription?: string | undefined;
    ogImage?:
      | {
          assetId: string;
          url: string;
        }
      | undefined;
  }
>;
export type Seo = z.infer<typeof SeoSchema>;
export declare const PrivacySchema: z.ZodObject<
  {
    /** Hash only. Never the plain passcode. Must be stripped from public responses (toPublicMetadata). */
    passcodeHash: z.ZodOptional<z.ZodString>;
    noIndex: z.ZodBoolean;
    expiresAt: z.ZodOptional<z.ZodString>;
  },
  'strict',
  z.ZodTypeAny,
  {
    noIndex: boolean;
    passcodeHash?: string | undefined;
    expiresAt?: string | undefined;
  },
  {
    noIndex: boolean;
    passcodeHash?: string | undefined;
    expiresAt?: string | undefined;
  }
>;
export type Privacy = z.infer<typeof PrivacySchema>;
export declare const InvitationMetadataSchema: z.ZodEffects<
  z.ZodObject<
    {
      schemaVersion: z.ZodLiteral<1>;
      meta: z.ZodObject<
        {
          draftId: z.ZodString;
          eventType: z.ZodEnum<
            [
              'wedding',
              'engagement',
              'birthday',
              'anniversary',
              'bride-to-be',
              'groom-to-be',
              'baby-shower',
              'gender-reveal',
              'naming-ceremony',
              'housewarming',
              'religious-ceremony',
              'graduation',
              'retirement',
              'corporate-event',
              'party-get-together',
            ]
          >;
          /** e.g. "wedding-01". Must equal `${eventType}-0${templateNo}`. */
          templateId: z.ZodString;
          templateNo: z.ZodUnion<[z.ZodLiteral<1>, z.ZodLiteral<2>]>;
          title: z.ZodString;
          language: z.ZodString;
          direction: z.ZodEnum<['ltr', 'rtl']>;
          createdAt: z.ZodString;
          updatedAt: z.ZodString;
          lastSavedLocalAt: z.ZodOptional<z.ZodString>;
        },
        'strict',
        z.ZodTypeAny,
        {
          title: string;
          draftId: string;
          eventType:
            | 'wedding'
            | 'engagement'
            | 'birthday'
            | 'anniversary'
            | 'bride-to-be'
            | 'groom-to-be'
            | 'baby-shower'
            | 'gender-reveal'
            | 'naming-ceremony'
            | 'housewarming'
            | 'religious-ceremony'
            | 'graduation'
            | 'retirement'
            | 'corporate-event'
            | 'party-get-together';
          templateId: string;
          templateNo: 1 | 2;
          language: string;
          direction: 'ltr' | 'rtl';
          createdAt: string;
          updatedAt: string;
          lastSavedLocalAt?: string | undefined;
        },
        {
          title: string;
          draftId: string;
          eventType:
            | 'wedding'
            | 'engagement'
            | 'birthday'
            | 'anniversary'
            | 'bride-to-be'
            | 'groom-to-be'
            | 'baby-shower'
            | 'gender-reveal'
            | 'naming-ceremony'
            | 'housewarming'
            | 'religious-ceremony'
            | 'graduation'
            | 'retirement'
            | 'corporate-event'
            | 'party-get-together';
          templateId: string;
          templateNo: 1 | 2;
          language: string;
          direction: 'ltr' | 'rtl';
          createdAt: string;
          updatedAt: string;
          lastSavedLocalAt?: string | undefined;
        }
      >;
      theme: z.ZodObject<
        {
          palette: z.ZodObject<
            {
              primary: z.ZodString;
              secondary: z.ZodString;
              accent: z.ZodString;
              background: z.ZodString;
              surface: z.ZodString;
              text: z.ZodString;
              mutedText: z.ZodString;
            },
            'strict',
            z.ZodTypeAny,
            {
              text: string;
              primary: string;
              secondary: string;
              accent: string;
              background: string;
              surface: string;
              mutedText: string;
            },
            {
              text: string;
              primary: string;
              secondary: string;
              accent: string;
              background: string;
              surface: string;
              mutedText: string;
            }
          >;
          fonts: z.ZodObject<
            {
              heading: z.ZodObject<
                {
                  family: z.ZodString;
                  weight: z.ZodNumber;
                },
                'strict',
                z.ZodTypeAny,
                {
                  family: string;
                  weight: number;
                },
                {
                  family: string;
                  weight: number;
                }
              >;
              body: z.ZodObject<
                {
                  family: z.ZodString;
                  weight: z.ZodNumber;
                },
                'strict',
                z.ZodTypeAny,
                {
                  family: string;
                  weight: number;
                },
                {
                  family: string;
                  weight: number;
                }
              >;
              script: z.ZodOptional<
                z.ZodObject<
                  {
                    family: z.ZodString;
                    weight: z.ZodNumber;
                  },
                  'strict',
                  z.ZodTypeAny,
                  {
                    family: string;
                    weight: number;
                  },
                  {
                    family: string;
                    weight: number;
                  }
                >
              >;
            },
            'strict',
            z.ZodTypeAny,
            {
              heading: {
                family: string;
                weight: number;
              };
              body: {
                family: string;
                weight: number;
              };
              script?:
                | {
                    family: string;
                    weight: number;
                  }
                | undefined;
            },
            {
              heading: {
                family: string;
                weight: number;
              };
              body: {
                family: string;
                weight: number;
              };
              script?:
                | {
                    family: string;
                    weight: number;
                  }
                | undefined;
            }
          >;
          baseFontScale: z.ZodNumber;
          radius: z.ZodNumber;
          backgroundPattern: z.ZodOptional<
            z.ZodObject<
              {
                type: z.ZodEnum<['none', 'floral', 'confetti', 'paisley', 'geometric']>;
                opacity: z.ZodNumber;
              },
              'strict',
              z.ZodTypeAny,
              {
                type: 'none' | 'floral' | 'confetti' | 'paisley' | 'geometric';
                opacity: number;
              },
              {
                type: 'none' | 'floral' | 'confetti' | 'paisley' | 'geometric';
                opacity: number;
              }
            >
          >;
        },
        'strict',
        z.ZodTypeAny,
        {
          palette: {
            text: string;
            primary: string;
            secondary: string;
            accent: string;
            background: string;
            surface: string;
            mutedText: string;
          };
          fonts: {
            heading: {
              family: string;
              weight: number;
            };
            body: {
              family: string;
              weight: number;
            };
            script?:
              | {
                  family: string;
                  weight: number;
                }
              | undefined;
          };
          baseFontScale: number;
          radius: number;
          backgroundPattern?:
            | {
                type: 'none' | 'floral' | 'confetti' | 'paisley' | 'geometric';
                opacity: number;
              }
            | undefined;
        },
        {
          palette: {
            text: string;
            primary: string;
            secondary: string;
            accent: string;
            background: string;
            surface: string;
            mutedText: string;
          };
          fonts: {
            heading: {
              family: string;
              weight: number;
            };
            body: {
              family: string;
              weight: number;
            };
            script?:
              | {
                  family: string;
                  weight: number;
                }
              | undefined;
          };
          baseFontScale: number;
          radius: number;
          backgroundPattern?:
            | {
                type: 'none' | 'floral' | 'confetti' | 'paisley' | 'geometric';
                opacity: number;
              }
            | undefined;
        }
      >;
      music: z.ZodOptional<
        z.ZodObject<
          {
            assetId: z.ZodString;
            url: z.ZodString;
            title: z.ZodOptional<z.ZodString>;
            loop: z.ZodBoolean;
          },
          'strict',
          z.ZodTypeAny,
          {
            assetId: string;
            url: string;
            loop: boolean;
            title?: string | undefined;
          },
          {
            assetId: string;
            url: string;
            loop: boolean;
            title?: string | undefined;
          }
        >
      >;
      sections: z.ZodArray<
        z.ZodObject<
          {
            id: z.ZodString;
            type: z.ZodEnum<
              [
                'hero',
                'couple',
                'story',
                'eventDetails',
                'countdown',
                'schedule',
                'gallery',
                'venue',
                'familyList',
                'hostMessage',
                'rsvp',
                'gifts',
                'video',
                'dressCode',
                'footer',
                'custom',
              ]
            >;
            visible: z.ZodBoolean;
            locked: z.ZodOptional<z.ZodBoolean>;
            layoutVariant: z.ZodString;
            /** Section box width / height. Percent layouts are resolved against this box. */
            aspectRatio: z.ZodNumber;
            mobileAspectRatio: z.ZodOptional<z.ZodNumber>;
            background: z.ZodEffects<
              z.ZodObject<
                {
                  type: z.ZodEnum<['color', 'image', 'gradient']>;
                  /** color: hex. image: asset URL. gradient: a CSS *-gradient(...) expression (no url()). */
                  value: z.ZodString;
                  overlayOpacity: z.ZodNumber;
                },
                'strict',
                z.ZodTypeAny,
                {
                  value: string;
                  type: 'image' | 'color' | 'gradient';
                  overlayOpacity: number;
                },
                {
                  value: string;
                  type: 'image' | 'color' | 'gradient';
                  overlayOpacity: number;
                }
              >,
              {
                value: string;
                type: 'image' | 'color' | 'gradient';
                overlayOpacity: number;
              },
              {
                value: string;
                type: 'image' | 'color' | 'gradient';
                overlayOpacity: number;
              }
            >;
            elements: z.ZodArray<
              z.ZodEffects<
                z.ZodObject<
                  {
                    id: z.ZodString;
                    kind: z.ZodEnum<
                      ['text', 'image', 'button', 'divider', 'icon', 'map', 'countdown']
                    >;
                    /** Stable template-defined slot name (e.g. "hero.title"); the manifest locks elements by slot. */
                    slot: z.ZodOptional<z.ZodString>;
                    text: z.ZodOptional<
                      z.ZodObject<
                        {
                          value: z.ZodString;
                          /** Sanitised HTML subset. Sanitisation is enforced server-side on write. */
                          richValue: z.ZodOptional<z.ZodString>;
                          /** Binding key, e.g. "eventData.date": the renderer fills this text from eventData. */
                          key: z.ZodOptional<z.ZodString>;
                        },
                        'strict',
                        z.ZodTypeAny,
                        {
                          value: string;
                          richValue?: string | undefined;
                          key?: string | undefined;
                        },
                        {
                          value: string;
                          richValue?: string | undefined;
                          key?: string | undefined;
                        }
                      >
                    >;
                    style: z.ZodOptional<
                      z.ZodObject<
                        {
                          fontFamily: z.ZodOptional<z.ZodString>;
                          fontSize: z.ZodOptional<z.ZodNumber>;
                          fontWeight: z.ZodOptional<z.ZodNumber>;
                          fontStyle: z.ZodOptional<z.ZodEnum<['normal', 'italic']>>;
                          letterSpacing: z.ZodOptional<z.ZodNumber>;
                          lineHeight: z.ZodOptional<z.ZodNumber>;
                          color: z.ZodOptional<z.ZodString>;
                          textAlign: z.ZodOptional<
                            z.ZodEnum<['left', 'center', 'right', 'justify']>
                          >;
                          textTransform: z.ZodOptional<
                            z.ZodEnum<['none', 'uppercase', 'lowercase', 'capitalize']>
                          >;
                          opacity: z.ZodOptional<z.ZodNumber>;
                        },
                        'strict',
                        z.ZodTypeAny,
                        {
                          opacity?: number | undefined;
                          fontFamily?: string | undefined;
                          fontSize?: number | undefined;
                          fontWeight?: number | undefined;
                          fontStyle?: 'normal' | 'italic' | undefined;
                          letterSpacing?: number | undefined;
                          lineHeight?: number | undefined;
                          color?: string | undefined;
                          textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
                          textTransform?:
                            'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
                        },
                        {
                          opacity?: number | undefined;
                          fontFamily?: string | undefined;
                          fontSize?: number | undefined;
                          fontWeight?: number | undefined;
                          fontStyle?: 'normal' | 'italic' | undefined;
                          letterSpacing?: number | undefined;
                          lineHeight?: number | undefined;
                          color?: string | undefined;
                          textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
                          textTransform?:
                            'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
                        }
                      >
                    >;
                    image: z.ZodOptional<
                      z.ZodObject<
                        {
                          assetId: z.ZodString;
                          /** Absent for bundled sample images. */
                          s3Key: z.ZodOptional<z.ZodString>;
                          url: z.ZodString;
                          thumbUrl: z.ZodOptional<z.ZodString>;
                          naturalWidth: z.ZodNumber;
                          naturalHeight: z.ZodNumber;
                          fit: z.ZodEnum<['cover', 'contain']>;
                          focalPoint: z.ZodObject<
                            {
                              x: z.ZodNumber;
                              y: z.ZodNumber;
                            },
                            'strict',
                            z.ZodTypeAny,
                            {
                              x: number;
                              y: number;
                            },
                            {
                              x: number;
                              y: number;
                            }
                          >;
                          crop: z.ZodOptional<
                            z.ZodObject<
                              {
                                x: z.ZodNumber;
                                y: z.ZodNumber;
                                w: z.ZodNumber;
                                h: z.ZodNumber;
                              },
                              'strict',
                              z.ZodTypeAny,
                              {
                                x: number;
                                y: number;
                                w: number;
                                h: number;
                              },
                              {
                                x: number;
                                y: number;
                                w: number;
                                h: number;
                              }
                            >
                          >;
                          orientation: z.ZodEnum<['landscape', 'portrait', 'square']>;
                          shape: z.ZodEnum<
                            ['rect', 'circle', 'arch', 'rounded', 'heart']
                          >;
                          /** May be empty in a draft; the submit checklist requires it. */
                          alt: z.ZodString;
                          filter: z.ZodOptional<
                            z.ZodObject<
                              {
                                brightness: z.ZodNumber;
                                contrast: z.ZodNumber;
                                grayscale: z.ZodNumber;
                              },
                              'strict',
                              z.ZodTypeAny,
                              {
                                brightness: number;
                                contrast: number;
                                grayscale: number;
                              },
                              {
                                brightness: number;
                                contrast: number;
                                grayscale: number;
                              }
                            >
                          >;
                        },
                        'strict',
                        z.ZodTypeAny,
                        {
                          assetId: string;
                          url: string;
                          naturalWidth: number;
                          naturalHeight: number;
                          fit: 'cover' | 'contain';
                          focalPoint: {
                            x: number;
                            y: number;
                          };
                          orientation: 'landscape' | 'portrait' | 'square';
                          shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
                          alt: string;
                          filter?:
                            | {
                                brightness: number;
                                contrast: number;
                                grayscale: number;
                              }
                            | undefined;
                          s3Key?: string | undefined;
                          thumbUrl?: string | undefined;
                          crop?:
                            | {
                                x: number;
                                y: number;
                                w: number;
                                h: number;
                              }
                            | undefined;
                        },
                        {
                          assetId: string;
                          url: string;
                          naturalWidth: number;
                          naturalHeight: number;
                          fit: 'cover' | 'contain';
                          focalPoint: {
                            x: number;
                            y: number;
                          };
                          orientation: 'landscape' | 'portrait' | 'square';
                          shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
                          alt: string;
                          filter?:
                            | {
                                brightness: number;
                                contrast: number;
                                grayscale: number;
                              }
                            | undefined;
                          s3Key?: string | undefined;
                          thumbUrl?: string | undefined;
                          crop?:
                            | {
                                x: number;
                                y: number;
                                w: number;
                                h: number;
                              }
                            | undefined;
                        }
                      >
                    >;
                    button: z.ZodOptional<
                      z.ZodObject<
                        {
                          label: z.ZodString;
                          action: z.ZodEnum<['link', 'rsvp', 'calendar', 'map']>;
                          /** Only for action "link": http(s), mailto:, tel: or an in-page "#anchor". */
                          href: z.ZodOptional<z.ZodString>;
                        },
                        'strict',
                        z.ZodTypeAny,
                        {
                          label: string;
                          action: 'map' | 'rsvp' | 'link' | 'calendar';
                          href?: string | undefined;
                        },
                        {
                          label: string;
                          action: 'map' | 'rsvp' | 'link' | 'calendar';
                          href?: string | undefined;
                        }
                      >
                    >;
                    icon: z.ZodOptional<
                      z.ZodObject<
                        {
                          /** Icon name resolved by the web app's icon set (e.g. "om", "crescent", "cake"). */
                          name: z.ZodString;
                        },
                        'strict',
                        z.ZodTypeAny,
                        {
                          name: string;
                        },
                        {
                          name: string;
                        }
                      >
                    >;
                    layout: z.ZodObject<
                      {
                        x: z.ZodNumber;
                        y: z.ZodNumber;
                        w: z.ZodNumber;
                        h: z.ZodNumber;
                        z: z.ZodNumber;
                        rotation: z.ZodNumber;
                      } & {
                        breakpoints: z.ZodOptional<
                          z.ZodObject<
                            {
                              mobile: z.ZodOptional<
                                z.ZodObject<
                                  {
                                    x: z.ZodOptional<z.ZodNumber>;
                                    y: z.ZodOptional<z.ZodNumber>;
                                    w: z.ZodOptional<z.ZodNumber>;
                                    h: z.ZodOptional<z.ZodNumber>;
                                    z: z.ZodOptional<z.ZodNumber>;
                                    rotation: z.ZodOptional<z.ZodNumber>;
                                  },
                                  'strict',
                                  z.ZodTypeAny,
                                  {
                                    x?: number | undefined;
                                    y?: number | undefined;
                                    w?: number | undefined;
                                    h?: number | undefined;
                                    z?: number | undefined;
                                    rotation?: number | undefined;
                                  },
                                  {
                                    x?: number | undefined;
                                    y?: number | undefined;
                                    w?: number | undefined;
                                    h?: number | undefined;
                                    z?: number | undefined;
                                    rotation?: number | undefined;
                                  }
                                >
                              >;
                            },
                            'strict',
                            z.ZodTypeAny,
                            {
                              mobile?:
                                | {
                                    x?: number | undefined;
                                    y?: number | undefined;
                                    w?: number | undefined;
                                    h?: number | undefined;
                                    z?: number | undefined;
                                    rotation?: number | undefined;
                                  }
                                | undefined;
                            },
                            {
                              mobile?:
                                | {
                                    x?: number | undefined;
                                    y?: number | undefined;
                                    w?: number | undefined;
                                    h?: number | undefined;
                                    z?: number | undefined;
                                    rotation?: number | undefined;
                                  }
                                | undefined;
                            }
                          >
                        >;
                      },
                      'strict',
                      z.ZodTypeAny,
                      {
                        x: number;
                        y: number;
                        w: number;
                        h: number;
                        z: number;
                        rotation: number;
                        breakpoints?:
                          | {
                              mobile?:
                                | {
                                    x?: number | undefined;
                                    y?: number | undefined;
                                    w?: number | undefined;
                                    h?: number | undefined;
                                    z?: number | undefined;
                                    rotation?: number | undefined;
                                  }
                                | undefined;
                            }
                          | undefined;
                      },
                      {
                        x: number;
                        y: number;
                        w: number;
                        h: number;
                        z: number;
                        rotation: number;
                        breakpoints?:
                          | {
                              mobile?:
                                | {
                                    x?: number | undefined;
                                    y?: number | undefined;
                                    w?: number | undefined;
                                    h?: number | undefined;
                                    z?: number | undefined;
                                    rotation?: number | undefined;
                                  }
                                | undefined;
                            }
                          | undefined;
                      }
                    >;
                    animation: z.ZodOptional<
                      z.ZodObject<
                        {
                          type: z.ZodEnum<
                            [
                              'none',
                              'fadeIn',
                              'fadeUp',
                              'zoomIn',
                              'slideLeft',
                              'slideRight',
                            ]
                          >;
                          delay: z.ZodNumber;
                          duration: z.ZodNumber;
                        },
                        'strict',
                        z.ZodTypeAny,
                        {
                          type:
                            | 'none'
                            | 'fadeIn'
                            | 'fadeUp'
                            | 'zoomIn'
                            | 'slideLeft'
                            | 'slideRight';
                          delay: number;
                          duration: number;
                        },
                        {
                          type:
                            | 'none'
                            | 'fadeIn'
                            | 'fadeUp'
                            | 'zoomIn'
                            | 'slideLeft'
                            | 'slideRight';
                          delay: number;
                          duration: number;
                        }
                      >
                    >;
                    editable: z.ZodObject<
                      {
                        text: z.ZodBoolean;
                        move: z.ZodBoolean;
                        resize: z.ZodBoolean;
                        delete: z.ZodBoolean;
                      },
                      'strict',
                      z.ZodTypeAny,
                      {
                        text: boolean;
                        move: boolean;
                        resize: boolean;
                        delete: boolean;
                      },
                      {
                        text: boolean;
                        move: boolean;
                        resize: boolean;
                        delete: boolean;
                      }
                    >;
                  },
                  'strict',
                  z.ZodTypeAny,
                  {
                    id: string;
                    kind:
                      | 'map'
                      | 'countdown'
                      | 'text'
                      | 'image'
                      | 'button'
                      | 'divider'
                      | 'icon';
                    layout: {
                      x: number;
                      y: number;
                      w: number;
                      h: number;
                      z: number;
                      rotation: number;
                      breakpoints?:
                        | {
                            mobile?:
                              | {
                                  x?: number | undefined;
                                  y?: number | undefined;
                                  w?: number | undefined;
                                  h?: number | undefined;
                                  z?: number | undefined;
                                  rotation?: number | undefined;
                                }
                              | undefined;
                          }
                        | undefined;
                    };
                    editable: {
                      text: boolean;
                      move: boolean;
                      resize: boolean;
                      delete: boolean;
                    };
                    text?:
                      | {
                          value: string;
                          richValue?: string | undefined;
                          key?: string | undefined;
                        }
                      | undefined;
                    image?:
                      | {
                          assetId: string;
                          url: string;
                          naturalWidth: number;
                          naturalHeight: number;
                          fit: 'cover' | 'contain';
                          focalPoint: {
                            x: number;
                            y: number;
                          };
                          orientation: 'landscape' | 'portrait' | 'square';
                          shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
                          alt: string;
                          filter?:
                            | {
                                brightness: number;
                                contrast: number;
                                grayscale: number;
                              }
                            | undefined;
                          s3Key?: string | undefined;
                          thumbUrl?: string | undefined;
                          crop?:
                            | {
                                x: number;
                                y: number;
                                w: number;
                                h: number;
                              }
                            | undefined;
                        }
                      | undefined;
                    button?:
                      | {
                          label: string;
                          action: 'map' | 'rsvp' | 'link' | 'calendar';
                          href?: string | undefined;
                        }
                      | undefined;
                    icon?:
                      | {
                          name: string;
                        }
                      | undefined;
                    slot?: string | undefined;
                    style?:
                      | {
                          opacity?: number | undefined;
                          fontFamily?: string | undefined;
                          fontSize?: number | undefined;
                          fontWeight?: number | undefined;
                          fontStyle?: 'normal' | 'italic' | undefined;
                          letterSpacing?: number | undefined;
                          lineHeight?: number | undefined;
                          color?: string | undefined;
                          textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
                          textTransform?:
                            'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
                        }
                      | undefined;
                    animation?:
                      | {
                          type:
                            | 'none'
                            | 'fadeIn'
                            | 'fadeUp'
                            | 'zoomIn'
                            | 'slideLeft'
                            | 'slideRight';
                          delay: number;
                          duration: number;
                        }
                      | undefined;
                  },
                  {
                    id: string;
                    kind:
                      | 'map'
                      | 'countdown'
                      | 'text'
                      | 'image'
                      | 'button'
                      | 'divider'
                      | 'icon';
                    layout: {
                      x: number;
                      y: number;
                      w: number;
                      h: number;
                      z: number;
                      rotation: number;
                      breakpoints?:
                        | {
                            mobile?:
                              | {
                                  x?: number | undefined;
                                  y?: number | undefined;
                                  w?: number | undefined;
                                  h?: number | undefined;
                                  z?: number | undefined;
                                  rotation?: number | undefined;
                                }
                              | undefined;
                          }
                        | undefined;
                    };
                    editable: {
                      text: boolean;
                      move: boolean;
                      resize: boolean;
                      delete: boolean;
                    };
                    text?:
                      | {
                          value: string;
                          richValue?: string | undefined;
                          key?: string | undefined;
                        }
                      | undefined;
                    image?:
                      | {
                          assetId: string;
                          url: string;
                          naturalWidth: number;
                          naturalHeight: number;
                          fit: 'cover' | 'contain';
                          focalPoint: {
                            x: number;
                            y: number;
                          };
                          orientation: 'landscape' | 'portrait' | 'square';
                          shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
                          alt: string;
                          filter?:
                            | {
                                brightness: number;
                                contrast: number;
                                grayscale: number;
                              }
                            | undefined;
                          s3Key?: string | undefined;
                          thumbUrl?: string | undefined;
                          crop?:
                            | {
                                x: number;
                                y: number;
                                w: number;
                                h: number;
                              }
                            | undefined;
                        }
                      | undefined;
                    button?:
                      | {
                          label: string;
                          action: 'map' | 'rsvp' | 'link' | 'calendar';
                          href?: string | undefined;
                        }
                      | undefined;
                    icon?:
                      | {
                          name: string;
                        }
                      | undefined;
                    slot?: string | undefined;
                    style?:
                      | {
                          opacity?: number | undefined;
                          fontFamily?: string | undefined;
                          fontSize?: number | undefined;
                          fontWeight?: number | undefined;
                          fontStyle?: 'normal' | 'italic' | undefined;
                          letterSpacing?: number | undefined;
                          lineHeight?: number | undefined;
                          color?: string | undefined;
                          textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
                          textTransform?:
                            'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
                        }
                      | undefined;
                    animation?:
                      | {
                          type:
                            | 'none'
                            | 'fadeIn'
                            | 'fadeUp'
                            | 'zoomIn'
                            | 'slideLeft'
                            | 'slideRight';
                          delay: number;
                          duration: number;
                        }
                      | undefined;
                  }
                >,
                {
                  id: string;
                  kind:
                    | 'map'
                    | 'countdown'
                    | 'text'
                    | 'image'
                    | 'button'
                    | 'divider'
                    | 'icon';
                  layout: {
                    x: number;
                    y: number;
                    w: number;
                    h: number;
                    z: number;
                    rotation: number;
                    breakpoints?:
                      | {
                          mobile?:
                            | {
                                x?: number | undefined;
                                y?: number | undefined;
                                w?: number | undefined;
                                h?: number | undefined;
                                z?: number | undefined;
                                rotation?: number | undefined;
                              }
                            | undefined;
                        }
                      | undefined;
                  };
                  editable: {
                    text: boolean;
                    move: boolean;
                    resize: boolean;
                    delete: boolean;
                  };
                  text?:
                    | {
                        value: string;
                        richValue?: string | undefined;
                        key?: string | undefined;
                      }
                    | undefined;
                  image?:
                    | {
                        assetId: string;
                        url: string;
                        naturalWidth: number;
                        naturalHeight: number;
                        fit: 'cover' | 'contain';
                        focalPoint: {
                          x: number;
                          y: number;
                        };
                        orientation: 'landscape' | 'portrait' | 'square';
                        shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
                        alt: string;
                        filter?:
                          | {
                              brightness: number;
                              contrast: number;
                              grayscale: number;
                            }
                          | undefined;
                        s3Key?: string | undefined;
                        thumbUrl?: string | undefined;
                        crop?:
                          | {
                              x: number;
                              y: number;
                              w: number;
                              h: number;
                            }
                          | undefined;
                      }
                    | undefined;
                  button?:
                    | {
                        label: string;
                        action: 'map' | 'rsvp' | 'link' | 'calendar';
                        href?: string | undefined;
                      }
                    | undefined;
                  icon?:
                    | {
                        name: string;
                      }
                    | undefined;
                  slot?: string | undefined;
                  style?:
                    | {
                        opacity?: number | undefined;
                        fontFamily?: string | undefined;
                        fontSize?: number | undefined;
                        fontWeight?: number | undefined;
                        fontStyle?: 'normal' | 'italic' | undefined;
                        letterSpacing?: number | undefined;
                        lineHeight?: number | undefined;
                        color?: string | undefined;
                        textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
                        textTransform?:
                          'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
                      }
                    | undefined;
                  animation?:
                    | {
                        type:
                          | 'none'
                          | 'fadeIn'
                          | 'fadeUp'
                          | 'zoomIn'
                          | 'slideLeft'
                          | 'slideRight';
                        delay: number;
                        duration: number;
                      }
                    | undefined;
                },
                {
                  id: string;
                  kind:
                    | 'map'
                    | 'countdown'
                    | 'text'
                    | 'image'
                    | 'button'
                    | 'divider'
                    | 'icon';
                  layout: {
                    x: number;
                    y: number;
                    w: number;
                    h: number;
                    z: number;
                    rotation: number;
                    breakpoints?:
                      | {
                          mobile?:
                            | {
                                x?: number | undefined;
                                y?: number | undefined;
                                w?: number | undefined;
                                h?: number | undefined;
                                z?: number | undefined;
                                rotation?: number | undefined;
                              }
                            | undefined;
                        }
                      | undefined;
                  };
                  editable: {
                    text: boolean;
                    move: boolean;
                    resize: boolean;
                    delete: boolean;
                  };
                  text?:
                    | {
                        value: string;
                        richValue?: string | undefined;
                        key?: string | undefined;
                      }
                    | undefined;
                  image?:
                    | {
                        assetId: string;
                        url: string;
                        naturalWidth: number;
                        naturalHeight: number;
                        fit: 'cover' | 'contain';
                        focalPoint: {
                          x: number;
                          y: number;
                        };
                        orientation: 'landscape' | 'portrait' | 'square';
                        shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
                        alt: string;
                        filter?:
                          | {
                              brightness: number;
                              contrast: number;
                              grayscale: number;
                            }
                          | undefined;
                        s3Key?: string | undefined;
                        thumbUrl?: string | undefined;
                        crop?:
                          | {
                              x: number;
                              y: number;
                              w: number;
                              h: number;
                            }
                          | undefined;
                      }
                    | undefined;
                  button?:
                    | {
                        label: string;
                        action: 'map' | 'rsvp' | 'link' | 'calendar';
                        href?: string | undefined;
                      }
                    | undefined;
                  icon?:
                    | {
                        name: string;
                      }
                    | undefined;
                  slot?: string | undefined;
                  style?:
                    | {
                        opacity?: number | undefined;
                        fontFamily?: string | undefined;
                        fontSize?: number | undefined;
                        fontWeight?: number | undefined;
                        fontStyle?: 'normal' | 'italic' | undefined;
                        letterSpacing?: number | undefined;
                        lineHeight?: number | undefined;
                        color?: string | undefined;
                        textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
                        textTransform?:
                          'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
                      }
                    | undefined;
                  animation?:
                    | {
                        type:
                          | 'none'
                          | 'fadeIn'
                          | 'fadeUp'
                          | 'zoomIn'
                          | 'slideLeft'
                          | 'slideRight';
                        delay: number;
                        duration: number;
                      }
                    | undefined;
                }
              >,
              'many'
            >;
          },
          'strict',
          z.ZodTypeAny,
          {
            type:
              | 'hero'
              | 'couple'
              | 'story'
              | 'eventDetails'
              | 'countdown'
              | 'schedule'
              | 'gallery'
              | 'venue'
              | 'familyList'
              | 'hostMessage'
              | 'rsvp'
              | 'gifts'
              | 'video'
              | 'dressCode'
              | 'footer'
              | 'custom';
            background: {
              value: string;
              type: 'image' | 'color' | 'gradient';
              overlayOpacity: number;
            };
            id: string;
            visible: boolean;
            layoutVariant: string;
            aspectRatio: number;
            elements: {
              id: string;
              kind:
                'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon';
              layout: {
                x: number;
                y: number;
                w: number;
                h: number;
                z: number;
                rotation: number;
                breakpoints?:
                  | {
                      mobile?:
                        | {
                            x?: number | undefined;
                            y?: number | undefined;
                            w?: number | undefined;
                            h?: number | undefined;
                            z?: number | undefined;
                            rotation?: number | undefined;
                          }
                        | undefined;
                    }
                  | undefined;
              };
              editable: {
                text: boolean;
                move: boolean;
                resize: boolean;
                delete: boolean;
              };
              text?:
                | {
                    value: string;
                    richValue?: string | undefined;
                    key?: string | undefined;
                  }
                | undefined;
              image?:
                | {
                    assetId: string;
                    url: string;
                    naturalWidth: number;
                    naturalHeight: number;
                    fit: 'cover' | 'contain';
                    focalPoint: {
                      x: number;
                      y: number;
                    };
                    orientation: 'landscape' | 'portrait' | 'square';
                    shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
                    alt: string;
                    filter?:
                      | {
                          brightness: number;
                          contrast: number;
                          grayscale: number;
                        }
                      | undefined;
                    s3Key?: string | undefined;
                    thumbUrl?: string | undefined;
                    crop?:
                      | {
                          x: number;
                          y: number;
                          w: number;
                          h: number;
                        }
                      | undefined;
                  }
                | undefined;
              button?:
                | {
                    label: string;
                    action: 'map' | 'rsvp' | 'link' | 'calendar';
                    href?: string | undefined;
                  }
                | undefined;
              icon?:
                | {
                    name: string;
                  }
                | undefined;
              slot?: string | undefined;
              style?:
                | {
                    opacity?: number | undefined;
                    fontFamily?: string | undefined;
                    fontSize?: number | undefined;
                    fontWeight?: number | undefined;
                    fontStyle?: 'normal' | 'italic' | undefined;
                    letterSpacing?: number | undefined;
                    lineHeight?: number | undefined;
                    color?: string | undefined;
                    textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
                    textTransform?:
                      'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
                  }
                | undefined;
              animation?:
                | {
                    type:
                      | 'none'
                      | 'fadeIn'
                      | 'fadeUp'
                      | 'zoomIn'
                      | 'slideLeft'
                      | 'slideRight';
                    delay: number;
                    duration: number;
                  }
                | undefined;
            }[];
            locked?: boolean | undefined;
            mobileAspectRatio?: number | undefined;
          },
          {
            type:
              | 'hero'
              | 'couple'
              | 'story'
              | 'eventDetails'
              | 'countdown'
              | 'schedule'
              | 'gallery'
              | 'venue'
              | 'familyList'
              | 'hostMessage'
              | 'rsvp'
              | 'gifts'
              | 'video'
              | 'dressCode'
              | 'footer'
              | 'custom';
            background: {
              value: string;
              type: 'image' | 'color' | 'gradient';
              overlayOpacity: number;
            };
            id: string;
            visible: boolean;
            layoutVariant: string;
            aspectRatio: number;
            elements: {
              id: string;
              kind:
                'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon';
              layout: {
                x: number;
                y: number;
                w: number;
                h: number;
                z: number;
                rotation: number;
                breakpoints?:
                  | {
                      mobile?:
                        | {
                            x?: number | undefined;
                            y?: number | undefined;
                            w?: number | undefined;
                            h?: number | undefined;
                            z?: number | undefined;
                            rotation?: number | undefined;
                          }
                        | undefined;
                    }
                  | undefined;
              };
              editable: {
                text: boolean;
                move: boolean;
                resize: boolean;
                delete: boolean;
              };
              text?:
                | {
                    value: string;
                    richValue?: string | undefined;
                    key?: string | undefined;
                  }
                | undefined;
              image?:
                | {
                    assetId: string;
                    url: string;
                    naturalWidth: number;
                    naturalHeight: number;
                    fit: 'cover' | 'contain';
                    focalPoint: {
                      x: number;
                      y: number;
                    };
                    orientation: 'landscape' | 'portrait' | 'square';
                    shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
                    alt: string;
                    filter?:
                      | {
                          brightness: number;
                          contrast: number;
                          grayscale: number;
                        }
                      | undefined;
                    s3Key?: string | undefined;
                    thumbUrl?: string | undefined;
                    crop?:
                      | {
                          x: number;
                          y: number;
                          w: number;
                          h: number;
                        }
                      | undefined;
                  }
                | undefined;
              button?:
                | {
                    label: string;
                    action: 'map' | 'rsvp' | 'link' | 'calendar';
                    href?: string | undefined;
                  }
                | undefined;
              icon?:
                | {
                    name: string;
                  }
                | undefined;
              slot?: string | undefined;
              style?:
                | {
                    opacity?: number | undefined;
                    fontFamily?: string | undefined;
                    fontSize?: number | undefined;
                    fontWeight?: number | undefined;
                    fontStyle?: 'normal' | 'italic' | undefined;
                    letterSpacing?: number | undefined;
                    lineHeight?: number | undefined;
                    color?: string | undefined;
                    textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
                    textTransform?:
                      'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
                  }
                | undefined;
              animation?:
                | {
                    type:
                      | 'none'
                      | 'fadeIn'
                      | 'fadeUp'
                      | 'zoomIn'
                      | 'slideLeft'
                      | 'slideRight';
                    delay: number;
                    duration: number;
                  }
                | undefined;
            }[];
            locked?: boolean | undefined;
            mobileAspectRatio?: number | undefined;
          }
        >,
        'many'
      >;
      eventData: z.ZodObject<
        {
          hosts: z.ZodArray<
            z.ZodObject<
              {
                name: z.ZodString;
                role: z.ZodOptional<z.ZodString>;
              },
              'strict',
              z.ZodTypeAny,
              {
                name: string;
                role?: string | undefined;
              },
              {
                name: string;
                role?: string | undefined;
              }
            >,
            'many'
          >;
          date: z.ZodOptional<z.ZodString>;
          time: z.ZodOptional<z.ZodString>;
          /** IANA time zone, e.g. "Asia/Kolkata". */
          timezone: z.ZodOptional<z.ZodString>;
          venue: z.ZodOptional<
            z.ZodObject<
              {
                name: z.ZodString;
                address: z.ZodString;
                lat: z.ZodOptional<z.ZodNumber>;
                lng: z.ZodOptional<z.ZodNumber>;
                mapUrl: z.ZodOptional<z.ZodString>;
              },
              'strict',
              z.ZodTypeAny,
              {
                name: string;
                address: string;
                lat?: number | undefined;
                lng?: number | undefined;
                mapUrl?: string | undefined;
              },
              {
                name: string;
                address: string;
                lat?: number | undefined;
                lng?: number | undefined;
                mapUrl?: string | undefined;
              }
            >
          >;
          schedule: z.ZodArray<
            z.ZodObject<
              {
                id: z.ZodString;
                title: z.ZodString;
                time: z.ZodString;
                location: z.ZodOptional<z.ZodString>;
                description: z.ZodOptional<z.ZodString>;
              },
              'strict',
              z.ZodTypeAny,
              {
                id: string;
                time: string;
                title: string;
                location?: string | undefined;
                description?: string | undefined;
              },
              {
                id: string;
                time: string;
                title: string;
                location?: string | undefined;
                description?: string | undefined;
              }
            >,
            'many'
          >;
          rsvp: z.ZodObject<
            {
              enabled: z.ZodBoolean;
              deadline: z.ZodOptional<z.ZodString>;
              fields: z.ZodArray<
                z.ZodEnum<
                  ['name', 'email', 'phone', 'attending', 'guests', 'dietary', 'message']
                >,
                'many'
              >;
            },
            'strict',
            z.ZodTypeAny,
            {
              enabled: boolean;
              fields: (
                | 'message'
                | 'name'
                | 'email'
                | 'phone'
                | 'attending'
                | 'guests'
                | 'dietary'
              )[];
              deadline?: string | undefined;
            },
            {
              enabled: boolean;
              fields: (
                | 'message'
                | 'name'
                | 'email'
                | 'phone'
                | 'attending'
                | 'guests'
                | 'dietary'
              )[];
              deadline?: string | undefined;
            }
          >;
        },
        'strict',
        z.ZodTypeAny,
        {
          schedule: {
            id: string;
            time: string;
            title: string;
            location?: string | undefined;
            description?: string | undefined;
          }[];
          rsvp: {
            enabled: boolean;
            fields: (
              'message' | 'name' | 'email' | 'phone' | 'attending' | 'guests' | 'dietary'
            )[];
            deadline?: string | undefined;
          };
          hosts: {
            name: string;
            role?: string | undefined;
          }[];
          venue?:
            | {
                name: string;
                address: string;
                lat?: number | undefined;
                lng?: number | undefined;
                mapUrl?: string | undefined;
              }
            | undefined;
          date?: string | undefined;
          time?: string | undefined;
          timezone?: string | undefined;
        },
        {
          schedule: {
            id: string;
            time: string;
            title: string;
            location?: string | undefined;
            description?: string | undefined;
          }[];
          rsvp: {
            enabled: boolean;
            fields: (
              'message' | 'name' | 'email' | 'phone' | 'attending' | 'guests' | 'dietary'
            )[];
            deadline?: string | undefined;
          };
          hosts: {
            name: string;
            role?: string | undefined;
          }[];
          venue?:
            | {
                name: string;
                address: string;
                lat?: number | undefined;
                lng?: number | undefined;
                mapUrl?: string | undefined;
              }
            | undefined;
          date?: string | undefined;
          time?: string | undefined;
          timezone?: string | undefined;
        }
      >;
      seo: z.ZodObject<
        {
          ogTitle: z.ZodOptional<z.ZodString>;
          ogDescription: z.ZodOptional<z.ZodString>;
          ogImage: z.ZodOptional<
            z.ZodObject<
              {
                assetId: z.ZodString;
                url: z.ZodString;
              },
              'strict',
              z.ZodTypeAny,
              {
                assetId: string;
                url: string;
              },
              {
                assetId: string;
                url: string;
              }
            >
          >;
        },
        'strict',
        z.ZodTypeAny,
        {
          ogTitle?: string | undefined;
          ogDescription?: string | undefined;
          ogImage?:
            | {
                assetId: string;
                url: string;
              }
            | undefined;
        },
        {
          ogTitle?: string | undefined;
          ogDescription?: string | undefined;
          ogImage?:
            | {
                assetId: string;
                url: string;
              }
            | undefined;
        }
      >;
      privacy: z.ZodObject<
        {
          /** Hash only. Never the plain passcode. Must be stripped from public responses (toPublicMetadata). */
          passcodeHash: z.ZodOptional<z.ZodString>;
          noIndex: z.ZodBoolean;
          expiresAt: z.ZodOptional<z.ZodString>;
        },
        'strict',
        z.ZodTypeAny,
        {
          noIndex: boolean;
          passcodeHash?: string | undefined;
          expiresAt?: string | undefined;
        },
        {
          noIndex: boolean;
          passcodeHash?: string | undefined;
          expiresAt?: string | undefined;
        }
      >;
    },
    'strict',
    z.ZodTypeAny,
    {
      schemaVersion: 1;
      meta: {
        title: string;
        draftId: string;
        eventType:
          | 'wedding'
          | 'engagement'
          | 'birthday'
          | 'anniversary'
          | 'bride-to-be'
          | 'groom-to-be'
          | 'baby-shower'
          | 'gender-reveal'
          | 'naming-ceremony'
          | 'housewarming'
          | 'religious-ceremony'
          | 'graduation'
          | 'retirement'
          | 'corporate-event'
          | 'party-get-together';
        templateId: string;
        templateNo: 1 | 2;
        language: string;
        direction: 'ltr' | 'rtl';
        createdAt: string;
        updatedAt: string;
        lastSavedLocalAt?: string | undefined;
      };
      theme: {
        palette: {
          text: string;
          primary: string;
          secondary: string;
          accent: string;
          background: string;
          surface: string;
          mutedText: string;
        };
        fonts: {
          heading: {
            family: string;
            weight: number;
          };
          body: {
            family: string;
            weight: number;
          };
          script?:
            | {
                family: string;
                weight: number;
              }
            | undefined;
        };
        baseFontScale: number;
        radius: number;
        backgroundPattern?:
          | {
              type: 'none' | 'floral' | 'confetti' | 'paisley' | 'geometric';
              opacity: number;
            }
          | undefined;
      };
      sections: {
        type:
          | 'hero'
          | 'couple'
          | 'story'
          | 'eventDetails'
          | 'countdown'
          | 'schedule'
          | 'gallery'
          | 'venue'
          | 'familyList'
          | 'hostMessage'
          | 'rsvp'
          | 'gifts'
          | 'video'
          | 'dressCode'
          | 'footer'
          | 'custom';
        background: {
          value: string;
          type: 'image' | 'color' | 'gradient';
          overlayOpacity: number;
        };
        id: string;
        visible: boolean;
        layoutVariant: string;
        aspectRatio: number;
        elements: {
          id: string;
          kind: 'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon';
          layout: {
            x: number;
            y: number;
            w: number;
            h: number;
            z: number;
            rotation: number;
            breakpoints?:
              | {
                  mobile?:
                    | {
                        x?: number | undefined;
                        y?: number | undefined;
                        w?: number | undefined;
                        h?: number | undefined;
                        z?: number | undefined;
                        rotation?: number | undefined;
                      }
                    | undefined;
                }
              | undefined;
          };
          editable: {
            text: boolean;
            move: boolean;
            resize: boolean;
            delete: boolean;
          };
          text?:
            | {
                value: string;
                richValue?: string | undefined;
                key?: string | undefined;
              }
            | undefined;
          image?:
            | {
                assetId: string;
                url: string;
                naturalWidth: number;
                naturalHeight: number;
                fit: 'cover' | 'contain';
                focalPoint: {
                  x: number;
                  y: number;
                };
                orientation: 'landscape' | 'portrait' | 'square';
                shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
                alt: string;
                filter?:
                  | {
                      brightness: number;
                      contrast: number;
                      grayscale: number;
                    }
                  | undefined;
                s3Key?: string | undefined;
                thumbUrl?: string | undefined;
                crop?:
                  | {
                      x: number;
                      y: number;
                      w: number;
                      h: number;
                    }
                  | undefined;
              }
            | undefined;
          button?:
            | {
                label: string;
                action: 'map' | 'rsvp' | 'link' | 'calendar';
                href?: string | undefined;
              }
            | undefined;
          icon?:
            | {
                name: string;
              }
            | undefined;
          slot?: string | undefined;
          style?:
            | {
                opacity?: number | undefined;
                fontFamily?: string | undefined;
                fontSize?: number | undefined;
                fontWeight?: number | undefined;
                fontStyle?: 'normal' | 'italic' | undefined;
                letterSpacing?: number | undefined;
                lineHeight?: number | undefined;
                color?: string | undefined;
                textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
                textTransform?:
                  'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
              }
            | undefined;
          animation?:
            | {
                type:
                  'none' | 'fadeIn' | 'fadeUp' | 'zoomIn' | 'slideLeft' | 'slideRight';
                delay: number;
                duration: number;
              }
            | undefined;
        }[];
        locked?: boolean | undefined;
        mobileAspectRatio?: number | undefined;
      }[];
      eventData: {
        schedule: {
          id: string;
          time: string;
          title: string;
          location?: string | undefined;
          description?: string | undefined;
        }[];
        rsvp: {
          enabled: boolean;
          fields: (
            'message' | 'name' | 'email' | 'phone' | 'attending' | 'guests' | 'dietary'
          )[];
          deadline?: string | undefined;
        };
        hosts: {
          name: string;
          role?: string | undefined;
        }[];
        venue?:
          | {
              name: string;
              address: string;
              lat?: number | undefined;
              lng?: number | undefined;
              mapUrl?: string | undefined;
            }
          | undefined;
        date?: string | undefined;
        time?: string | undefined;
        timezone?: string | undefined;
      };
      seo: {
        ogTitle?: string | undefined;
        ogDescription?: string | undefined;
        ogImage?:
          | {
              assetId: string;
              url: string;
            }
          | undefined;
      };
      privacy: {
        noIndex: boolean;
        passcodeHash?: string | undefined;
        expiresAt?: string | undefined;
      };
      music?:
        | {
            assetId: string;
            url: string;
            loop: boolean;
            title?: string | undefined;
          }
        | undefined;
    },
    {
      schemaVersion: 1;
      meta: {
        title: string;
        draftId: string;
        eventType:
          | 'wedding'
          | 'engagement'
          | 'birthday'
          | 'anniversary'
          | 'bride-to-be'
          | 'groom-to-be'
          | 'baby-shower'
          | 'gender-reveal'
          | 'naming-ceremony'
          | 'housewarming'
          | 'religious-ceremony'
          | 'graduation'
          | 'retirement'
          | 'corporate-event'
          | 'party-get-together';
        templateId: string;
        templateNo: 1 | 2;
        language: string;
        direction: 'ltr' | 'rtl';
        createdAt: string;
        updatedAt: string;
        lastSavedLocalAt?: string | undefined;
      };
      theme: {
        palette: {
          text: string;
          primary: string;
          secondary: string;
          accent: string;
          background: string;
          surface: string;
          mutedText: string;
        };
        fonts: {
          heading: {
            family: string;
            weight: number;
          };
          body: {
            family: string;
            weight: number;
          };
          script?:
            | {
                family: string;
                weight: number;
              }
            | undefined;
        };
        baseFontScale: number;
        radius: number;
        backgroundPattern?:
          | {
              type: 'none' | 'floral' | 'confetti' | 'paisley' | 'geometric';
              opacity: number;
            }
          | undefined;
      };
      sections: {
        type:
          | 'hero'
          | 'couple'
          | 'story'
          | 'eventDetails'
          | 'countdown'
          | 'schedule'
          | 'gallery'
          | 'venue'
          | 'familyList'
          | 'hostMessage'
          | 'rsvp'
          | 'gifts'
          | 'video'
          | 'dressCode'
          | 'footer'
          | 'custom';
        background: {
          value: string;
          type: 'image' | 'color' | 'gradient';
          overlayOpacity: number;
        };
        id: string;
        visible: boolean;
        layoutVariant: string;
        aspectRatio: number;
        elements: {
          id: string;
          kind: 'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon';
          layout: {
            x: number;
            y: number;
            w: number;
            h: number;
            z: number;
            rotation: number;
            breakpoints?:
              | {
                  mobile?:
                    | {
                        x?: number | undefined;
                        y?: number | undefined;
                        w?: number | undefined;
                        h?: number | undefined;
                        z?: number | undefined;
                        rotation?: number | undefined;
                      }
                    | undefined;
                }
              | undefined;
          };
          editable: {
            text: boolean;
            move: boolean;
            resize: boolean;
            delete: boolean;
          };
          text?:
            | {
                value: string;
                richValue?: string | undefined;
                key?: string | undefined;
              }
            | undefined;
          image?:
            | {
                assetId: string;
                url: string;
                naturalWidth: number;
                naturalHeight: number;
                fit: 'cover' | 'contain';
                focalPoint: {
                  x: number;
                  y: number;
                };
                orientation: 'landscape' | 'portrait' | 'square';
                shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
                alt: string;
                filter?:
                  | {
                      brightness: number;
                      contrast: number;
                      grayscale: number;
                    }
                  | undefined;
                s3Key?: string | undefined;
                thumbUrl?: string | undefined;
                crop?:
                  | {
                      x: number;
                      y: number;
                      w: number;
                      h: number;
                    }
                  | undefined;
              }
            | undefined;
          button?:
            | {
                label: string;
                action: 'map' | 'rsvp' | 'link' | 'calendar';
                href?: string | undefined;
              }
            | undefined;
          icon?:
            | {
                name: string;
              }
            | undefined;
          slot?: string | undefined;
          style?:
            | {
                opacity?: number | undefined;
                fontFamily?: string | undefined;
                fontSize?: number | undefined;
                fontWeight?: number | undefined;
                fontStyle?: 'normal' | 'italic' | undefined;
                letterSpacing?: number | undefined;
                lineHeight?: number | undefined;
                color?: string | undefined;
                textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
                textTransform?:
                  'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
              }
            | undefined;
          animation?:
            | {
                type:
                  'none' | 'fadeIn' | 'fadeUp' | 'zoomIn' | 'slideLeft' | 'slideRight';
                delay: number;
                duration: number;
              }
            | undefined;
        }[];
        locked?: boolean | undefined;
        mobileAspectRatio?: number | undefined;
      }[];
      eventData: {
        schedule: {
          id: string;
          time: string;
          title: string;
          location?: string | undefined;
          description?: string | undefined;
        }[];
        rsvp: {
          enabled: boolean;
          fields: (
            'message' | 'name' | 'email' | 'phone' | 'attending' | 'guests' | 'dietary'
          )[];
          deadline?: string | undefined;
        };
        hosts: {
          name: string;
          role?: string | undefined;
        }[];
        venue?:
          | {
              name: string;
              address: string;
              lat?: number | undefined;
              lng?: number | undefined;
              mapUrl?: string | undefined;
            }
          | undefined;
        date?: string | undefined;
        time?: string | undefined;
        timezone?: string | undefined;
      };
      seo: {
        ogTitle?: string | undefined;
        ogDescription?: string | undefined;
        ogImage?:
          | {
              assetId: string;
              url: string;
            }
          | undefined;
      };
      privacy: {
        noIndex: boolean;
        passcodeHash?: string | undefined;
        expiresAt?: string | undefined;
      };
      music?:
        | {
            assetId: string;
            url: string;
            loop: boolean;
            title?: string | undefined;
          }
        | undefined;
    }
  >,
  {
    schemaVersion: 1;
    meta: {
      title: string;
      draftId: string;
      eventType:
        | 'wedding'
        | 'engagement'
        | 'birthday'
        | 'anniversary'
        | 'bride-to-be'
        | 'groom-to-be'
        | 'baby-shower'
        | 'gender-reveal'
        | 'naming-ceremony'
        | 'housewarming'
        | 'religious-ceremony'
        | 'graduation'
        | 'retirement'
        | 'corporate-event'
        | 'party-get-together';
      templateId: string;
      templateNo: 1 | 2;
      language: string;
      direction: 'ltr' | 'rtl';
      createdAt: string;
      updatedAt: string;
      lastSavedLocalAt?: string | undefined;
    };
    theme: {
      palette: {
        text: string;
        primary: string;
        secondary: string;
        accent: string;
        background: string;
        surface: string;
        mutedText: string;
      };
      fonts: {
        heading: {
          family: string;
          weight: number;
        };
        body: {
          family: string;
          weight: number;
        };
        script?:
          | {
              family: string;
              weight: number;
            }
          | undefined;
      };
      baseFontScale: number;
      radius: number;
      backgroundPattern?:
        | {
            type: 'none' | 'floral' | 'confetti' | 'paisley' | 'geometric';
            opacity: number;
          }
        | undefined;
    };
    sections: {
      type:
        | 'hero'
        | 'couple'
        | 'story'
        | 'eventDetails'
        | 'countdown'
        | 'schedule'
        | 'gallery'
        | 'venue'
        | 'familyList'
        | 'hostMessage'
        | 'rsvp'
        | 'gifts'
        | 'video'
        | 'dressCode'
        | 'footer'
        | 'custom';
      background: {
        value: string;
        type: 'image' | 'color' | 'gradient';
        overlayOpacity: number;
      };
      id: string;
      visible: boolean;
      layoutVariant: string;
      aspectRatio: number;
      elements: {
        id: string;
        kind: 'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon';
        layout: {
          x: number;
          y: number;
          w: number;
          h: number;
          z: number;
          rotation: number;
          breakpoints?:
            | {
                mobile?:
                  | {
                      x?: number | undefined;
                      y?: number | undefined;
                      w?: number | undefined;
                      h?: number | undefined;
                      z?: number | undefined;
                      rotation?: number | undefined;
                    }
                  | undefined;
              }
            | undefined;
        };
        editable: {
          text: boolean;
          move: boolean;
          resize: boolean;
          delete: boolean;
        };
        text?:
          | {
              value: string;
              richValue?: string | undefined;
              key?: string | undefined;
            }
          | undefined;
        image?:
          | {
              assetId: string;
              url: string;
              naturalWidth: number;
              naturalHeight: number;
              fit: 'cover' | 'contain';
              focalPoint: {
                x: number;
                y: number;
              };
              orientation: 'landscape' | 'portrait' | 'square';
              shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
              alt: string;
              filter?:
                | {
                    brightness: number;
                    contrast: number;
                    grayscale: number;
                  }
                | undefined;
              s3Key?: string | undefined;
              thumbUrl?: string | undefined;
              crop?:
                | {
                    x: number;
                    y: number;
                    w: number;
                    h: number;
                  }
                | undefined;
            }
          | undefined;
        button?:
          | {
              label: string;
              action: 'map' | 'rsvp' | 'link' | 'calendar';
              href?: string | undefined;
            }
          | undefined;
        icon?:
          | {
              name: string;
            }
          | undefined;
        slot?: string | undefined;
        style?:
          | {
              opacity?: number | undefined;
              fontFamily?: string | undefined;
              fontSize?: number | undefined;
              fontWeight?: number | undefined;
              fontStyle?: 'normal' | 'italic' | undefined;
              letterSpacing?: number | undefined;
              lineHeight?: number | undefined;
              color?: string | undefined;
              textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
              textTransform?:
                'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
            }
          | undefined;
        animation?:
          | {
              type: 'none' | 'fadeIn' | 'fadeUp' | 'zoomIn' | 'slideLeft' | 'slideRight';
              delay: number;
              duration: number;
            }
          | undefined;
      }[];
      locked?: boolean | undefined;
      mobileAspectRatio?: number | undefined;
    }[];
    eventData: {
      schedule: {
        id: string;
        time: string;
        title: string;
        location?: string | undefined;
        description?: string | undefined;
      }[];
      rsvp: {
        enabled: boolean;
        fields: (
          'message' | 'name' | 'email' | 'phone' | 'attending' | 'guests' | 'dietary'
        )[];
        deadline?: string | undefined;
      };
      hosts: {
        name: string;
        role?: string | undefined;
      }[];
      venue?:
        | {
            name: string;
            address: string;
            lat?: number | undefined;
            lng?: number | undefined;
            mapUrl?: string | undefined;
          }
        | undefined;
      date?: string | undefined;
      time?: string | undefined;
      timezone?: string | undefined;
    };
    seo: {
      ogTitle?: string | undefined;
      ogDescription?: string | undefined;
      ogImage?:
        | {
            assetId: string;
            url: string;
          }
        | undefined;
    };
    privacy: {
      noIndex: boolean;
      passcodeHash?: string | undefined;
      expiresAt?: string | undefined;
    };
    music?:
      | {
          assetId: string;
          url: string;
          loop: boolean;
          title?: string | undefined;
        }
      | undefined;
  },
  {
    schemaVersion: 1;
    meta: {
      title: string;
      draftId: string;
      eventType:
        | 'wedding'
        | 'engagement'
        | 'birthday'
        | 'anniversary'
        | 'bride-to-be'
        | 'groom-to-be'
        | 'baby-shower'
        | 'gender-reveal'
        | 'naming-ceremony'
        | 'housewarming'
        | 'religious-ceremony'
        | 'graduation'
        | 'retirement'
        | 'corporate-event'
        | 'party-get-together';
      templateId: string;
      templateNo: 1 | 2;
      language: string;
      direction: 'ltr' | 'rtl';
      createdAt: string;
      updatedAt: string;
      lastSavedLocalAt?: string | undefined;
    };
    theme: {
      palette: {
        text: string;
        primary: string;
        secondary: string;
        accent: string;
        background: string;
        surface: string;
        mutedText: string;
      };
      fonts: {
        heading: {
          family: string;
          weight: number;
        };
        body: {
          family: string;
          weight: number;
        };
        script?:
          | {
              family: string;
              weight: number;
            }
          | undefined;
      };
      baseFontScale: number;
      radius: number;
      backgroundPattern?:
        | {
            type: 'none' | 'floral' | 'confetti' | 'paisley' | 'geometric';
            opacity: number;
          }
        | undefined;
    };
    sections: {
      type:
        | 'hero'
        | 'couple'
        | 'story'
        | 'eventDetails'
        | 'countdown'
        | 'schedule'
        | 'gallery'
        | 'venue'
        | 'familyList'
        | 'hostMessage'
        | 'rsvp'
        | 'gifts'
        | 'video'
        | 'dressCode'
        | 'footer'
        | 'custom';
      background: {
        value: string;
        type: 'image' | 'color' | 'gradient';
        overlayOpacity: number;
      };
      id: string;
      visible: boolean;
      layoutVariant: string;
      aspectRatio: number;
      elements: {
        id: string;
        kind: 'map' | 'countdown' | 'text' | 'image' | 'button' | 'divider' | 'icon';
        layout: {
          x: number;
          y: number;
          w: number;
          h: number;
          z: number;
          rotation: number;
          breakpoints?:
            | {
                mobile?:
                  | {
                      x?: number | undefined;
                      y?: number | undefined;
                      w?: number | undefined;
                      h?: number | undefined;
                      z?: number | undefined;
                      rotation?: number | undefined;
                    }
                  | undefined;
              }
            | undefined;
        };
        editable: {
          text: boolean;
          move: boolean;
          resize: boolean;
          delete: boolean;
        };
        text?:
          | {
              value: string;
              richValue?: string | undefined;
              key?: string | undefined;
            }
          | undefined;
        image?:
          | {
              assetId: string;
              url: string;
              naturalWidth: number;
              naturalHeight: number;
              fit: 'cover' | 'contain';
              focalPoint: {
                x: number;
                y: number;
              };
              orientation: 'landscape' | 'portrait' | 'square';
              shape: 'heart' | 'rect' | 'circle' | 'arch' | 'rounded';
              alt: string;
              filter?:
                | {
                    brightness: number;
                    contrast: number;
                    grayscale: number;
                  }
                | undefined;
              s3Key?: string | undefined;
              thumbUrl?: string | undefined;
              crop?:
                | {
                    x: number;
                    y: number;
                    w: number;
                    h: number;
                  }
                | undefined;
            }
          | undefined;
        button?:
          | {
              label: string;
              action: 'map' | 'rsvp' | 'link' | 'calendar';
              href?: string | undefined;
            }
          | undefined;
        icon?:
          | {
              name: string;
            }
          | undefined;
        slot?: string | undefined;
        style?:
          | {
              opacity?: number | undefined;
              fontFamily?: string | undefined;
              fontSize?: number | undefined;
              fontWeight?: number | undefined;
              fontStyle?: 'normal' | 'italic' | undefined;
              letterSpacing?: number | undefined;
              lineHeight?: number | undefined;
              color?: string | undefined;
              textAlign?: 'left' | 'center' | 'right' | 'justify' | undefined;
              textTransform?:
                'none' | 'uppercase' | 'lowercase' | 'capitalize' | undefined;
            }
          | undefined;
        animation?:
          | {
              type: 'none' | 'fadeIn' | 'fadeUp' | 'zoomIn' | 'slideLeft' | 'slideRight';
              delay: number;
              duration: number;
            }
          | undefined;
      }[];
      locked?: boolean | undefined;
      mobileAspectRatio?: number | undefined;
    }[];
    eventData: {
      schedule: {
        id: string;
        time: string;
        title: string;
        location?: string | undefined;
        description?: string | undefined;
      }[];
      rsvp: {
        enabled: boolean;
        fields: (
          'message' | 'name' | 'email' | 'phone' | 'attending' | 'guests' | 'dietary'
        )[];
        deadline?: string | undefined;
      };
      hosts: {
        name: string;
        role?: string | undefined;
      }[];
      venue?:
        | {
            name: string;
            address: string;
            lat?: number | undefined;
            lng?: number | undefined;
            mapUrl?: string | undefined;
          }
        | undefined;
      date?: string | undefined;
      time?: string | undefined;
      timezone?: string | undefined;
    };
    seo: {
      ogTitle?: string | undefined;
      ogDescription?: string | undefined;
      ogImage?:
        | {
            assetId: string;
            url: string;
          }
        | undefined;
    };
    privacy: {
      noIndex: boolean;
      passcodeHash?: string | undefined;
      expiresAt?: string | undefined;
    };
    music?:
      | {
          assetId: string;
          url: string;
          loop: boolean;
          title?: string | undefined;
        }
      | undefined;
  }
>;
export type InvitationMetadata = z.infer<typeof InvitationMetadataSchema>;
export {};
//# sourceMappingURL=metadata.d.ts.map
