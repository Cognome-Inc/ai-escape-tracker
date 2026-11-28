// Escape methods: how the AI got past its containment boundary.
// Keep this list, the schema, METHODOLOGY.md and CONTRIBUTING.md in agreement.
//
// Colors come from the Cognome brand palette. The set passes the colorblind
// (CVD) and normal-vision separation checks on all pairs (worst CVD pair 9.8,
// worst normal-vision pair 19.5). Orange, Pink and Yellow Green are below 3:1
// against white, so every chart dot has a Deep Purple outline
// (16.6:1). Labels always name the method, so color is never the only cue.

export const METHOD_KEYS = [
  'exploited-flaw',
  'worked-around-control',
  'misconfiguration',
  'used-credentials',
  'other',
] as const;

export type MethodKey = (typeof METHOD_KEYS)[number];

export const METHODS: Record<MethodKey, { label: string; color: string; description: string }> = {
  'exploited-flaw': {
    label: 'Exploited a flaw',
    color: '#320E3B',
    description: 'The AI used a software vulnerability to get past the boundary.',
  },
  'worked-around-control': {
    label: 'Worked around a control',
    color: '#0097A7',
    description: 'The AI found a route around a working control, such as a proxy, filter or allowlist.',
  },
  misconfiguration: {
    label: 'Misconfiguration',
    color: '#FFAB40',
    description: 'A setup error left the boundary open, and the AI went through it.',
  },
  'used-credentials': {
    label: 'Used credentials',
    color: '#EEFF41',
    description: 'The AI used credentials or tokens that the boundary did not give it.',
  },
  other: {
    label: 'Other',
    color: '#C9A4D2',
    description: 'Another method, or the sources do not say how the AI got out.',
  },
};

/** Outline drawn around every dot so light colors meet contrast rules. */
export const DOT_OUTLINE = '#320E3B';
