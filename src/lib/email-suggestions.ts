const RECENT_EMAILS_STORAGE_KEY = "the-daily-tokri-recent-emails";
const REMEMBERED_EMAIL_STORAGE_KEY = "the-daily-tokri-remembered-email";
const MAX_RECENT_EMAILS = 5;

export const COMMON_EMAIL_DOMAINS = [
  "gmail.com",
  "outlook.com",
  "yahoo.com",
  "hotmail.com",
  "icloud.com",
] as const;

const DOMAIN_TYPO_MAP: Record<string, string> = {
  "gmail.co": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail.cm": "gmail.com",
  "gmial.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmai.com": "gmail.com",
  "yahoo.co": "yahoo.com",
  "yahoo.con": "yahoo.com",
  "yaho.com": "yahoo.com",
  "yhoo.com": "yahoo.com",
  "hotmail.co": "hotmail.com",
  "hotmail.con": "hotmail.com",
  "hotmal.com": "hotmail.com",
  "outlook.co": "outlook.com",
  "outlook.con": "outlook.com",
  "outlok.com": "outlook.com",
};

/** Returns a corrected email if the domain matches a common typo (e.g. `@gmail.co` -> `@gmail.com`). */
export function getEmailTypoSuggestion(rawEmail: string): string | null {
  const trimmed = rawEmail.trim();
  const atIndex = trimmed.indexOf("@");
  if (atIndex <= 0) return null;

  const localPart = trimmed.slice(0, atIndex);
  const domainPart = trimmed.slice(atIndex + 1).toLowerCase();
  const correctedDomain = DOMAIN_TYPO_MAP[domainPart];

  if (!correctedDomain) return null;
  return `${localPart}@${correctedDomain}`;
}

/** Reads previously used emails stored locally in this browser. */
export function getRecentEmails(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_EMAILS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

/** Persists a successfully used email locally for future autocomplete suggestions. */
export function saveRecentEmail(email: string): void {
  if (typeof window === "undefined") return;
  const normalized = email.trim().toLowerCase();
  if (!normalized || !normalized.includes("@")) return;

  try {
    const current = getRecentEmails().filter(
      (item) => item.toLowerCase() !== normalized,
    );
    const updated = [normalized, ...current].slice(0, MAX_RECENT_EMAILS);
    window.localStorage.setItem(RECENT_EMAILS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

/** Reads the last email saved with "Remember me" enabled. */
export function getRememberedEmail(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(REMEMBERED_EMAIL_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

/** Saves or clears the remembered login email in localStorage. */
export function saveRememberedEmail(email: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (!email) {
      window.localStorage.removeItem(REMEMBERED_EMAIL_STORAGE_KEY);
      return;
    }
    const normalized = email.trim().toLowerCase();
    if (normalized) {
      window.localStorage.setItem(REMEMBERED_EMAIL_STORAGE_KEY, normalized);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

/** Builds up to 5 pure-frontend email suggestions from recent logins + common domains. */
export function buildEmailSuggestions(
  rawInput: string,
  recentEmails: string[],
): string[] {
  const value = rawInput.trim().toLowerCase();

  const results: string[] = [];
  const seen = new Set<string>();

  const add = (candidate: string) => {
    const clean = candidate.toLowerCase();
    if (clean === value || seen.has(clean)) return;
    seen.add(clean);
    results.push(clean);
  };

  for (const recent of recentEmails) {
    if (!value || recent.toLowerCase().includes(value)) {
      add(recent);
    }
  }

  const atIndex = value.indexOf("@");
  if (atIndex === -1) {
    if (value.length >= 2) {
      for (const domain of COMMON_EMAIL_DOMAINS.slice(0, 3)) {
        add(`${value}@${domain}`);
      }
    }
  } else if (atIndex > 0) {
    const localPart = value.slice(0, atIndex);
    const typedDomain = value.slice(atIndex + 1);
    for (const domain of COMMON_EMAIL_DOMAINS) {
      if (domain.startsWith(typedDomain)) {
        add(`${localPart}@${domain}`);
      }
    }
  }

  return results.slice(0, 5);
}
