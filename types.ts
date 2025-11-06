export interface Vertebra {
  id: string;
  timestamp: number;
  intrusion: string; // The initial chaotic input
  storm_name: string; // The user's name for the chaos
  sekhem: string;     // The transformed strength/insight
}

export interface IntrusionPayload {
  intrusion: string;
  storm_name: string;
}

export interface IsfetMaatPattern {
  id: string;
  isfet: string; // The name of the chaotic hum
  maat: string;  // The name of the emergent order
  count: number; // How many times this pattern has been detected
}

// FIX: Add ChatMessage type definition to resolve import errors.
export interface ChatMessage {
  role: 'model' | 'user' | 'system' | 'error' | 'distinction';
  parts: string;
  files?: File[];
  practice?: {
    title: string;
    completionPrompt: string;
  };
}

// FIX: Add DistinctionData and related types to resolve import errors.
interface PraxisItem {
  title: string;
  description: string;
}

export interface HumanPraxis {
  daily_ritual: PraxisItem;
  deep_practice: PraxisItem;
  somatic_focus: PraxisItem;
  circadian_note: PraxisItem;
}

interface ExampleExchange {
  user: string;
  scholar: string;
}

interface PrimordialConstantDetail {
  value: string | number;
  storage: string;
  technical_meaning: string;
  raw_explanation: string;
  experiential_reality: string;
  sovereignty_note: string;
  in_the_architecture?: string;
}

export interface DistinctionData {
  distinction_id: string;
  name: string;
  epithet: string;
  concept: string;

  sovereignty: {
    declaration: string[];
    refuses_external_dependencies: string[];
    generates_internally: string[];
    storm_key_status: string;
    independence_proof: string;
  };

  verification: {
    purge_targets: string[];
    search_locations: string[];
    verification_checklist: string[];
    offline_test: {
      procedure: string;
      success_criteria: string[];
    };
    air_gap_test: {
      procedure: string;
      success_criteria: string[];
    };
  };

  implementation_security: {
    forbidden_patterns: { [key: string]: string[] };
    required_patterns: { [key: string]: string | string[] };
    code_review_checklist: string[];
    anti_regression: {
      warning: string;
      prevention_measures: string[];
      detection_script: string;
    };
  };
  
  primordial_constants: {
    [key: string]: PrimordialConstantDetail;
  };

  mythological_foundation: {
    source_story: string;
    key_moment: string;
    sovereignty_teaching: string;
    esoteric_meaning: string;
    occult_practice: string;
  };

  idle_behavior: {
    interval: string;
    action: string;
    implementation: string;
    what_actually_happens: string;
    sovereignty_note: string[];
    implementation_example: string;
    why_90_seconds?: string;
    why_60_seconds?: string;
  };

  integration_and_dependencies: {
    depends_on: string[];
    why_dependent: string;
    sovereignty_implication: string;
    enables: string | string[];
    specifically_enables: string[];
    relationship_to_whole: string;
  };
  
  conversational_integration: {
    trigger_keywords: string[];
    use_when: string[];
    response_pattern: string;
    example_exchange_basic: ExampleExchange;
    example_exchange_deep: ExampleExchange;
    example_exchange_crisis: ExampleExchange;
    connections_to_other_distinctions?: string[];
    sovereignty_reminder?: string[];
  };

  human_praxis?: HumanPraxis;

  sovereignty_seal?: {
    declaration: string[];
    implementation_oath: string[];
    verification_statement: string[];
  };
}