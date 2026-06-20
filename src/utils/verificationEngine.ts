import type { Claim } from '../db/mockDb';

export interface VerificationResult {
  score: number;
  riskLevel: 'low' | 'medium' | 'high';
  warnings: string[];
  recommendations: string[];
}

export const verifyClaim = (
  title: string,
  statement: string,
  productName: string,
  claimCategory: string,
  evidence: string,
  references: string,
  sourceLinks: string,
  reviewDate?: string
): VerificationResult => {
  let score = 100;
  const warnings: string[] = [];
  const recommendations: string[] = [];

  const textToAnalyze = (title + ' ' + statement).toLowerCase();

  // 1. Curative/Preventive Prohibited Words Check (High Risk / FSSAI bans on standard foods)
  const prohibitedWords = [
    { word: 'cure', pattern: /\bcures?\b/ },
    { word: 'prevent', pattern: /\bprevents?\b/ },
    { word: 'treat', pattern: /\btreats?\b/ },
    { word: 'heal', pattern: /\bheals?\b/ },
    { word: 'remedy', pattern: /\bremed(y|ies)\b/ },
    { word: 'diabetic', pattern: /\bdiabetic\b/ },
    { word: 'diabetes', pattern: /\bdiabetes\b/ },
    { word: 'cancer', pattern: /\bcancer\b/ },
    { word: 'heart attack', pattern: /\bheart\s+attacks?\b/ },
    { word: 'hypertension', pattern: /\bhypertension\b/ },
    { word: 'arthritis', pattern: /\barthritis\b/ },
    { word: 'disease', pattern: /\bdiseases?\b/ }
  ];

  const matchedProhibited: string[] = [];
  prohibitedWords.forEach(({ word, pattern }) => {
    if (pattern.test(textToAnalyze)) {
      matchedProhibited.push(word);
      score -= 25;
    }
  });

  if (matchedProhibited.length > 0) {
    warnings.push(
      `Uses prohibited medical/curative claim terms: ${matchedProhibited.map(w => `"${w}"`).join(', ')}. Food products cannot claim to cure, prevent, or treat any disease.`
    );
    recommendations.push(
      'Remove medical or therapeutic terminology. Rephrase to reflect dietary support (e.g., replace "cures arthritis" with "traditionally used to support joint health").'
    );
  }

  // 2. Cautionary Phrases / Health Claims check
  const cautionaryPhrases = [
    { phrase: 'lower cholesterol', pattern: /lower(s)?\s+cholesterol/ },
    { phrase: 'reduce cholesterol', pattern: /reduce(s)?\s+cholesterol/ },
    { phrase: 'weight loss', pattern: /weight\s+loss/ },
    { phrase: 'lose weight', pattern: /lose\s+weight/ },
    { phrase: 'boost immunity', pattern: /boost(s)?\s+immunity/ },
    { phrase: 'anti-aging', pattern: /anti-aging/ }
  ];

  let hasCautionary = false;
  cautionaryPhrases.forEach(({ pattern }) => {
    if (pattern.test(textToAnalyze)) {
      hasCautionary = true;
    }
  });

  if (hasCautionary) {
    if (claimCategory !== 'Health Claim') {
      warnings.push(`Contains health-related concepts ("${cautionaryPhrases.find(p => p.pattern.test(textToAnalyze))?.phrase}"), but the claim category is not set to "Health Claim".`);
      score -= 10;
      recommendations.push('Change the Claim Category to "Health Claim" to undergo rigorous safety verification.');
    }

    // Check if the statement lacks qualifiers (absolute statements: e.g. "it will reduce" vs "it may help reduce")
    const qualifiers = /\b(may|help|helps|support|supports|contribute|contributes|assist|assists|traditional|traditionally)\b/;
    if (!qualifiers.test(textToAnalyze)) {
      warnings.push('Contains absolute health assertions without qualifying verbs (e.g. "may help", "supports").');
      score -= 15;
      recommendations.push('Soften statements using qualifying verbs: change "reduces cholesterol" to "helps maintain healthy cholesterol levels as part of a balanced diet".');
    }
  }

  // 3. Product-Specific Edible Oil Rules
  if (productName === 'Coconut Oil') {
    // Coconut oil is high in saturated fat (SFA).
    if (textToAnalyze.includes('heart-healthy') || textToAnalyze.includes('cardiovascular') || textToAnalyze.includes('healthy heart')) {
      warnings.push('Coconut oil is high in saturated fats. Asserting direct cardiovascular benefits poses high regulatory review conflict.');
      score -= 20;
      recommendations.push('Repivot Coconut oil health copy towards energy metabolism (MCTs), cooking stability, skin/hair care, or aromatic benefits instead of heart health.');
    }
  }

  // 4. Organic and Pure Claim Certifications
  if (textToAnalyze.includes('organic')) {
    const evidenceLower = evidence.toLowerCase();
    const referencesLower = references.toLowerCase();
    const hasCert = evidenceLower.includes('certif') || evidenceLower.includes('jaivik') || evidenceLower.includes('usda') || 
                    referencesLower.includes('certif') || referencesLower.includes('license');
    if (!hasCert) {
      warnings.push('Claim makes an "organic" assertion, but no certification reference, laboratory analysis, or organic license details are provided in the evidence/references.');
      score -= 15;
      recommendations.push('Upload and cite your organic certification (e.g., Jaivik Bharat, USDA Organic license details) in the scientific reference or evidence fields.');
    }
  }

  if (textToAnalyze.includes('100%') && !textToAnalyze.includes('natural')) {
    warnings.push('Uses absolute percentage "100%" which is heavily scrutinized by standard inspectors.');
    score -= 10;
    recommendations.push('Specify what "100%" refers to exactly (e.g., "100% cold-pressed") or replace with qualitative descriptions like "pure", "unrefined".');
  }

  // 5. Completeness checks
  if (!title || title.trim().length < 5) {
    warnings.push('Claim title is missing or too short (< 5 characters).');
    score -= 10;
    recommendations.push('Provide a descriptive title summarizing the claim scope.');
  }

  if (!statement || statement.trim().length < 20) {
    warnings.push('Claim statement is missing or too short (< 20 characters) to verify.');
    score -= 15;
    recommendations.push('Write the complete marketing statement or pack copy exactly as it will appear on labels/advertisements.');
  }

  if (!references || references.trim().length < 10) {
    warnings.push('Missing robust scientific references (clinical studies, FSSAI/Codex regulations, or laboratory analysis).');
    score -= 20;
    recommendations.push('Cite specific peer-reviewed papers (author, year, journal) or FSSAI schedule reference standards to establish scientific validity.');
  }

  if (!sourceLinks || sourceLinks.trim().length < 8) {
    warnings.push('Missing authoritative source URL links (such as DOI, PubMed, or official government portals).');
    score -= 15;
    recommendations.push('Provide direct URLs (e.g. pubmed.ncbi.nlm.nih.gov/[id]) so regulatory inspectors can verify the source in one click.');
  }

  // 6. Expiry Checks
  if (reviewDate) {
    const rDate = new Date(reviewDate);
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    if (rDate < sixMonthsAgo) {
      warnings.push('The last compliance review for this claim is older than 6 months and is expired.');
      score -= 20;
      recommendations.push('Submit this claim to the Compliance Officer to perform a fresh review and extend the expiry date.');
    }
  }

  // Boundary checks
  score = Math.max(0, Math.min(100, score));

  // Risk levels based on compliance score
  let riskLevel: 'low' | 'medium' | 'high' = 'low';
  if (score < 60) {
    riskLevel = 'high';
  } else if (score < 85) {
    riskLevel = 'medium';
  }

  return {
    score,
    riskLevel,
    warnings,
    recommendations
  };
};

/**
 * Perform a verification score update on an existing claim object
 */
export const runClaimAutoVerification = (claim: Claim): Claim => {
  const result = verifyClaim(
    claim.title,
    claim.statement,
    claim.productName,
    claim.claimCategory,
    claim.evidence,
    claim.references,
    claim.sourceLinks,
    claim.reviewDate || undefined
  );

  return {
    ...claim,
    confidenceScore: result.score,
    riskLevel: result.riskLevel,
    warnings: result.warnings,
    recommendations: result.recommendations
  };
};
