import {
  Check,
} from "lucide-react";
import { LandingNav } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatPercent } from "@/lib/utils";
import {
  FeatureGrid,
  LandingHeroActions,
  LandingCtaButton,
} from "@/components/landing/landing-animate";

const plans = [
  {
    name: "Free",
    price: "$0",
    description: "3 analyses/month",
    features: ["Property analyzer", "Basic reports", "Dashboard"],
  },
  {
    name: "Investor",
    price: "$49",
    description: "per month",
    features: ["Unlimited analyses", "AI reports", "Email reports", "Watchlist"],
    highlighted: true,
  },
  {
    name: "Pro",
    price: "$149",
    description: "per month",
    features: ["Everything in Investor", "Portfolio tracker", "Suburb research", "Priority support"],
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <LandingNav />

      <section className="mx-auto max-w-6xl px-4 py-20 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-5xl">
          AI Property Investment Research for Australian Investors
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-xl text-muted-foreground">
          Analyse cash flow, compare suburbs, generate AI reports, and track your
          property portfolio in one simple dashboard.
        </p>
        <LandingHeroActions />
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <FeatureGrid />
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="mb-8 text-center text-2xl font-bold">Demo Report Preview</h2>
        <Card className="mx-auto max-w-lg">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>42 Smith St, Parramatta NSW</CardTitle>
            <Badge>Good</Badge>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Property Price</p>
              <p className="font-semibold">{formatCurrency(750000)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Weekly Rent</p>
              <p className="font-semibold">$650</p>
            </div>
            <div>
              <p className="text-muted-foreground">Gross Yield</p>
              <p className="font-semibold">{formatPercent(4.51)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Monthly Cash Flow</p>
              <p className="font-semibold text-primary">-$842</p>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="mb-8 text-center text-2xl font-bold">Simple Pricing</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={plan.highlighted ? "border-primary shadow-md" : ""}
            >
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <p className="text-3xl font-bold">
                  {plan.price}
                  <span className="text-sm font-normal text-muted-foreground">
                    {" "}
                    {plan.description}
                  </span>
                </p>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-primary" />
                      {f}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-foreground">
          Make better property decisions before you buy.
        </h2>
        <LandingCtaButton />
      </section>
    </div>
  );
}
