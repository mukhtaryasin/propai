"use client";

import { useState } from "react";
import { Loader2, Link2, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ExtractedProperty } from "@/lib/validations/schemas";

type PropertyUrlImportProps = {
  onExtracted: (data: ExtractedProperty & { propertyUrl: string }) => void;
};

export function PropertyUrlImport({ onExtracted }: PropertyUrlImportProps) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleExtract() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/extract-property", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Extraction failed");
      onExtracted({ ...data.extracted, propertyUrl: url });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to extract property data");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Link2 className="h-5 w-5 text-primary" />
          Import from listing URL
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Paste a realestate.com.au, domain.com.au, or other listing link. AI will extract
          property details for you to review.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="property-url">Property listing URL</Label>
          <Input
            id="property-url"
            type="url"
            placeholder="https://www.domain.com.au/..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="button" onClick={handleExtract} disabled={loading || !url.trim()}>
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="mr-2 h-4 w-4" />
          )}
          Extract with AI
        </Button>
      </CardContent>
    </Card>
  );
}
