"use client";

import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  portfolioFormSchema,
} from "@/lib/validations/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type PortfolioFormValues = z.infer<typeof portfolioFormSchema>;

type PortfolioFormProps = {
  onSubmit: (values: PortfolioFormValues) => void;
  isSubmitting?: boolean;
};

export function PortfolioForm({ onSubmit, isSubmitting }: PortfolioFormProps) {
  const { register, handleSubmit } = useForm<PortfolioFormValues>({
    resolver: zodResolver(portfolioFormSchema) as Resolver<PortfolioFormValues>,
    defaultValues: {
      name: "",
      purchasePrice: 0,
      currentValue: 0,
      loanBalance: 0,
      weeklyRent: 0,
      monthlyExpenses: 0,
      purchaseDate: "",
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add Portfolio Property</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="name">Property Name</Label>
            <Input id="name" {...register("name")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="purchasePrice">Purchase Price</Label>
            <Input id="purchasePrice" type="number" {...register("purchasePrice")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="currentValue">Current Value</Label>
            <Input id="currentValue" type="number" {...register("currentValue")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="loanBalance">Loan Balance</Label>
            <Input id="loanBalance" type="number" {...register("loanBalance")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="weeklyRent">Weekly Rent</Label>
            <Input id="weeklyRent" type="number" {...register("weeklyRent")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="monthlyExpenses">Monthly Expenses</Label>
            <Input id="monthlyExpenses" type="number" {...register("monthlyExpenses")} />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="purchaseDate">Purchase Date</Label>
            <Input id="purchaseDate" type="date" {...register("purchaseDate")} />
          </div>
          <div className="md:col-span-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Add Property"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
