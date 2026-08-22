# ChurnGuard AI Insights

Build a modern SaaS-style web application called "ChurnGuard AI".

Purpose:

A customer retention intelligence platform that helps telecom companies identify customers likely to churn and take preventive actions.

Design Style:

- Minimalist

- Professional

- Enterprise-grade

- Inspired by Linear, Stripe, Vercel and Notion

- Dark theme

- Premium SaaS dashboard appearance

- Responsive on desktop and mobile

Color Palette:

Background: #0B0F19

Cards: #151B28

Primary Accent: #4F8CFF

Text: White

Secondary Text: #9CA3AF

Pages Required:

1. Dashboard

Display:

- Total Customers

- Churn Rate

- Retention Rate

- High Risk Customers

- Revenue At Risk

Charts:

- Churn Distribution

- Churn by Contract Type

- Churn by Internet Service

- Monthly Charges vs Churn

2. Customer Risk Explorer

Table showing:

- Customer ID

- Churn Probability

- Risk Level

- Monthly Charges

- Contract Type

Features:

- Search

- Sort

- Filter

- Export CSV

3. Individual Prediction Page

Input Form:

- Gender

- Senior Citizen

- Partner

- Dependents

- Tenure

- Phone Service

- Internet Service

- Contract

- Payment Method

- Monthly Charges

- Total Charges

Predict Button

Output:

- Churn Probability

- Risk Score

- Risk Badge

Risk Levels:

0-30% Low Risk

31-70% Medium Risk

71-100% High Risk

4. Explainability Page

Show:

Why customer may churn.

Display top factors:

- High Monthly Charges

- Month-to-Month Contract

- Low Tenure

- Fiber Internet

Use SHAP-style feature importance visualization.

5. Retention Recommendation Engine

If risk >70%

Recommend:

- Discount Offer

- Upgrade Plan

- Annual Contract Migration

- Customer Success Call

Display recommendation cards.

6. Insights Page

Show business insights:

- Top churn drivers

- Most loyal customers

- High value customers at risk

- Revenue risk summary

Additional Features:

- Smooth animations

- Clean cards

- Modern charts

- Professional icons

- Loading states

- Responsive layout

The application should feel like a product that could be used by telecom executives, customer success managers, and business analysts.

Make it look premium and internship-project worthy.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://churnguard-ai-intelligence.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/81ed9d92-8632-4737-9838-9a357a26fb02).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
