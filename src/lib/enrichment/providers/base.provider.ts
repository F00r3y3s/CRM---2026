export interface RateLimitConfig {
  maxRequests: number;
  perMilliseconds: number;
}

export interface PersonInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  domain?: string;
  companyName?: string;
  linkedinUrl?: string;
}

export interface CompanyInput {
  name?: string;
  domain?: string;
}

export interface BaseResult {
  creditsUsed: number;
  responseTimeMs: number;
  rawResponse: Record<string, any>;
}

export interface PersonResult extends BaseResult {
  email?: string;
  phone?: string;
  title?: string;
  linkedinUrl?: string;
  avatarUrl?: string;
  company?: Omit<CompanyResult, 'creditsUsed' | 'responseTimeMs' | 'rawResponse'>;
}

export interface CompanyResult extends BaseResult {
  revenue?: number;
  fundingTotal?: number;
  fundingStage?: string;
  employeeCount?: number;
  industry?: string;
  techStack?: string[];
  foundedYear?: number;
  headquarters?: string;
  socialProfiles?: Record<string, string>;
}

export interface EnrichmentProvider {
  name: string;
  isEnabled(): Promise<boolean>;
  getCreditsRemaining(): Promise<number>;
  enrichPerson(input: PersonInput): Promise<PersonResult | null>;
  enrichCompany(input: CompanyInput): Promise<CompanyResult | null>;
  getRateLimits(): RateLimitConfig | null;
}
