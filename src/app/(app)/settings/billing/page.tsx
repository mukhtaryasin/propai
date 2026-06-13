import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const plans = [
  { name: "Free", price: "$0", active: true },
  { name: "Investor", price: "$49/mo", active: false },
  { name: "Pro", price: "$149/mo", active: false },
];

export default function BillingPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Billing</h1>
        <p className="text-gray-500">Manage your subscription — Phase 2 placeholder</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Current Plan</CardTitle>
        </CardHeader>
        <CardContent>
          <Badge>Free Plan</Badge>
          <p className="mt-2 text-sm text-gray-600">
            Stripe integration coming soon. You currently have 3 analyses per month on the free plan.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {plans.map((plan) => (
          <Card key={plan.name}>
            <CardContent className="flex items-center justify-between py-4">
              <div>
                <p className="font-medium">{plan.name}</p>
                <p className="text-sm text-gray-500">{plan.price}</p>
              </div>
              {plan.active && <Badge>Current</Badge>}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
