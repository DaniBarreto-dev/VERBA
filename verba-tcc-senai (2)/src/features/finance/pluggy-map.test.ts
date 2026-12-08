import { describe, expect, it } from 'vitest';
import { pluggyCategory } from './pluggy-map';
describe('pluggyCategory', () => {
  it('traduz categorias da Pluggy', () => { expect(pluggyCategory('Groceries', false)).toBe('Alimentação'); expect(pluggyCategory('Salary', true)).toBe('Salário'); });
  it('usa Outros quando não reconhece', () => { expect(pluggyCategory(null, false)).toBe('Outros'); });
});
