import { businessScenario } from './business';
import type { ScenarioCategory, ScenarioTemplate } from '../types/game';

export const SCENARIO_TEMPLATES: Partial<
  Record<ScenarioCategory, ScenarioTemplate>
> = {
  business: businessScenario,
};

export function getScenarioTemplate(
  category: ScenarioCategory = 'business',
): ScenarioTemplate {
  return SCENARIO_TEMPLATES[category] ?? businessScenario;
}
