"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MotionStagger, MotionStaggerItem } from "@/components/motion/motion-page";
import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  FileText,
  GitCompare,
  Wallet,
} from "lucide-react";

const FEATURES: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: BarChart3,
    title: "Property Cash-Flow Analysis",
    description:
      "Model repayments, yields, and monthly cash flow for any Australian investment property.",
  },
  {
    icon: GitCompare,
    title: "AI Suburb Comparison",
    description:
      "Compare suburbs side-by-side with AI-powered insights on growth and rental potential.",
  },
  {
    icon: FileText,
    title: "Investment Report Generator",
    description:
      "Generate detailed AI investment reports with risks, strengths, and due diligence checklists.",
  },
  {
    icon: Wallet,
    title: "Portfolio Tracker",
    description:
      "Track equity, debt, and cash flow across your property portfolio in one dashboard.",
  },
];

export function LandingHeroActions() {
  return (
    <div className="mt-8 flex flex-wrap justify-center gap-4">
      <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
        <Button asChild size="lg" className="text-base">
          <Link href="/signup">Start Free</Link>
        </Button>
      </motion.div>
      <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
        <Button asChild variant="secondary" size="lg" className="text-base">
          <Link href="/reports/demo">View Demo Report</Link>
        </Button>
      </motion.div>
    </div>
  );
}

type Feature = {
  icon: LucideIcon;
  title: string;
  description: string;
};

export function FeatureGrid() {
  return (
    <MotionStagger className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {FEATURES.map(({ icon: Icon, title, description }) => (
        <MotionStaggerItem key={title}>
          <motion.div whileHover={{ y: -4 }} transition={{ type: "spring", stiffness: 300 }}>
            <Card className="h-full">
              <CardHeader>
                <Icon className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">{title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-base text-muted-foreground">{description}</p>
              </CardContent>
            </Card>
          </motion.div>
        </MotionStaggerItem>
      ))}
    </MotionStagger>
  );
}

export function LandingCtaButton() {
  return (
    <motion.div
      className="mt-6 inline-block"
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
    >
      <Button asChild size="lg" className="text-base">
        <Link href="/signup">Get Started Free</Link>
      </Button>
    </motion.div>
  );
}
