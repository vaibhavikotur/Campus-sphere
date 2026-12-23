const DEFAULT_ALLOWED_EMAIL_DOMAINS = ['bmsit.in'];

/**
 * Parses a comma-separated list of domains from ALLOWED_EMAIL_DOMAINS
 * into normalized lowercase domains without leading '@' or whitespace.
 */
export function parseAllowedEmailDomains(rawValue?: string): string[] {
  if (!rawValue || !rawValue.trim()) {
    return DEFAULT_ALLOWED_EMAIL_DOMAINS;
  }

  const parsed = rawValue
    .split(',')
    .map((entry) => entry.trim().toLowerCase().replace(/^@+/, ''))
    .filter(Boolean);

  return parsed.length > 0 ? Array.from(new Set(parsed)) : DEFAULT_ALLOWED_EMAIL_DOMAINS;
}

export const appConfig = {
  appName: 'CampuSphere',
  campusName: 'BMSIT&M',
  allowedEmailDomains: parseAllowedEmailDomains(import.meta.env.ALLOWED_EMAIL_DOMAINS),
  isDemoMode: true,
  moderationPenaltyPoints: 5,
  aicteTargetPoints: 100,
};

export function isAllowedInstitutionalEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  const atIndex = normalized.lastIndexOf('@');
  if (atIndex <= 0 || atIndex === normalized.length - 1) return false;
  const domain = normalized.slice(atIndex + 1);
  return appConfig.allowedEmailDomains.includes(domain);
}

export function formatAllowedDomainsLabel(): string {
  return appConfig.allowedEmailDomains.map((d) => `@${d}`).join(', ');
}
