import { EnrichmentProvider } from "./base.provider";
import { ApolloProvider } from "./apollo.provider";
import { HunterProvider } from "./hunter.provider";
import { RocketReachProvider } from "./rocketreach.provider";

// Re-export things
export * from "./base.provider";
export * from "./apollo.provider";
export * from "./hunter.provider";
export * from "./rocketreach.provider";

/**
 * Returns a configured instance of all available providers
 * In a real application, you might use DI or a factory pattern here.
 */
export function getRegisteredProviders(): EnrichmentProvider[] {
  return [
    new ApolloProvider(),
    new HunterProvider(),
    new RocketReachProvider()
  ];
}
