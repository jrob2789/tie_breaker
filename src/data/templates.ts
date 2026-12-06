import type { DecisionTemplate } from '../types/decision';

export const DECISION_TEMPLATES: DecisionTemplate[] = [
  {
    id: 'tpl_career_offer',
    category: 'Career',
    title: 'Early-stage startup vs. established tech company',
    prompt:
      'Should I leave my stable senior role at a large public tech company for a founding engineer offer at a Series A startup?',
    context:
      'I have 6 years of experience, a 12-month emergency fund, and want leadership growth over the next 3 years without burning out.',
    options: ['Join Series A Startup', 'Stay at Public Tech Co.', 'Negotiate Internal Transfer'],
    recommendedView: 'comparison',
  },
  {
    id: 'tpl_housing_buy_rent',
    category: 'Finance',
    title: 'Buy a condo now vs. rent and invest',
    prompt:
      'Should I buy a 2-bedroom condo this year or keep renting my apartment and invest my down payment in index funds?',
    context:
      'Planning to stay in the city for 4 to 6 years. Current mortgage rates are ~6.4%, and rent is 30% lower than the monthly mortgage + HOA.',
    options: ['Buy 2BR Condo Now', 'Rent & Invest Difference', 'Wait 12 Months & Reassess'],
    recommendedView: 'pros-cons',
  },
  {
    id: 'tpl_product_launch',
    category: 'Product',
    title: 'Launch lean MVP now vs. delay for polish',
    prompt:
      'Should our team ship our B2B SaaS beta to 15 design partners next week with manual onboarding, or delay 8 weeks to build full self-serve billing and analytics?',
    context:
      'Runway is 14 months. Two competitors recently raised seed rounds, and 5 pilot users are already asking for access.',
    options: ['Ship Concierge Beta Next Week', 'Delay 8 Weeks for Self-Serve'],
    recommendedView: 'swot',
  },
  {
    id: 'tpl_grad_school',
    category: 'Education',
    title: 'Full-time MBA vs. part-time vs. self-directed growth',
    prompt:
      'I want to pivot from operations into product strategy. Should I enroll in a full-time 2-year MBA, do an evening program while working, or pursue internal PM rotational projects?',
    context:
      'Total full-time cost including lost salary is ~$260k. Current employer offers $15k/year tuition reimbursement for part-time study.',
    options: ['Full-Time MBA', 'Part-Time Evening MBA', 'Internal PM Pivot'],
    recommendedView: 'comparison',
  },
];
