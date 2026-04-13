import { 
  EnrichmentProvider, 
  PersonInput, 
  PersonResult, 
  CompanyInput, 
  CompanyResult, 
  RateLimitConfig 
} from "./base.provider";

export class HunterProvider implements EnrichmentProvider {
  name = "HUNTER";

  async isEnabled(): Promise<boolean> {
    return !!process.env.HUNTER_API_KEY;
  }

  async getCreditsRemaining(): Promise<number> {
    // Implement API call to Hunter to get remaining credits
    return 1000; 
  }

  async enrichPerson(input: PersonInput): Promise<PersonResult | null> {
    const startTime = Date.now();
    // TODO: Actually implement Hunter API call
    // GET https://api.hunter.io/v2/email-finder
    
    // Stub implementation
    return {
      creditsUsed: 1,
      responseTimeMs: Date.now() - startTime,
      rawResponse: {},
    };
  }

  async enrichCompany(input: CompanyInput): Promise<CompanyResult | null> {
    // Hunter is mostly for people/emails, so we might return null here or just domain info
    return null;
  }

  getRateLimits(): RateLimitConfig | null {
    return {
      maxRequests: 15,
      perMilliseconds: 1000,
    };
  }
}
