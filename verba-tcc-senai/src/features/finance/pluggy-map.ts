const map: [RegExp, string][] = [
  [/food|groceries|restaurant|aliment|supermerc/i, 'Alimentação'],
  [/transport|fuel|taxi|ride|gas station|combust/i, 'Transporte'],
  [/rent|housing|utilities|moradia|aluguel/i, 'Moradia'],
  [/leisure|entertainment|travel|lazer/i, 'Lazer'],
  [/education|educa/i, 'Educação'],
  [/health|pharmacy|saúde|farm/i, 'Saúde'],
  [/salary|salário|payroll/i, 'Salário'],
];
export function pluggyCategory(category: string | null | undefined, income: boolean): string {
  const found = category ? map.find(([re]) => re.test(category)) : undefined;
  return found ? found[1] : income ? 'Outros (receita)' : 'Outros';
}
