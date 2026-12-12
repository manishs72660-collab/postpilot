// Flags unsupported / risky business claims in generated or edited content.
const RULES = [
  { re: /\b(100\s?%|hundred percent)\s*(guaranteed|safe|effective|natural|results?|success)/i, reason: 'Absolute guarantee claim' },
  { re: /\bguarantee(d|s)?\b/i, reason: 'Guarantee claim needs proof' },
  { re: /\b(no\.?\s?1|number\s?(one|1)|world'?s best|best in (the )?(india|world|city|market))\b|#1\b/i, reason: 'Unverified superlative / ranking claim' },
  { re: /\b(cure[sd]?|heals?|treats?)\b.*\b(cancer|diabetes|covid|arthritis|disease|asthma)\b/i, reason: 'Medical cure claim' },
  { re: /\b(clinically|scientifically) proven\b/i, reason: 'Unsupported scientific claim' },
  { re: /\b(risk[- ]?free|no risk|zero risk|no side effects?)\b/i, reason: 'Risk-free claim' },
  { re: /\b(miracle|magic(al)? (pill|formula|solution))\b/i, reason: 'Exaggerated miracle claim' },
  { re: /\b(get rich|double your money|guaranteed returns?|earn \$?\d[\d,]*\s*(per|a|\/)\s*(day|week|month))\b/i, reason: 'Financial earnings claim' },
  { re: /\b(lose|drop)\s+\d+\s*(kg|kgs|lbs|pounds|kilos)\b/i, reason: 'Specific weight-loss claim' },
  { re: /\b(instant(ly)?|overnight)\s+(results?|cure|relief|success|fame)\b/i, reason: 'Unrealistic instant-result claim' },
];

function validateClaims(text) {
  const warnings = [];
  if (!text) return warnings;
  for (const { re, reason } of RULES) {
    const m = text.match(re);
    if (m) warnings.push({ phrase: m[0].trim(), reason });
  }
  return warnings;
}

function contentText({ caption = '', hashtags = [], cta = '' }) {
  return [caption, cta, hashtags.join(' ')].join('\n');
}

module.exports = { validateClaims, contentText };
