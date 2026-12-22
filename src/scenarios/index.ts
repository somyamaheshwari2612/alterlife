import { academicScenario } from './academic';
import { businessScenario } from './business';
import {
  financialScenario,
  overwhelmScenario,
  relationshipScenario,
} from './fallbacks';
import type { ScenarioCategory, ScenarioTemplate } from '../types/game';

export const SCENARIO_TEMPLATES: Record<ScenarioCategory, ScenarioTemplate> = {
  business: businessScenario,
  academic: academicScenario,
  financial: financialScenario,
  relationship: relationshipScenario,
  overwhelm: overwhelmScenario,
};

export function getScenarioTemplate(
  category: ScenarioCategory = 'overwhelm',
): ScenarioTemplate {
  return SCENARIO_TEMPLATES[category] ?? overwhelmScenario;
}
