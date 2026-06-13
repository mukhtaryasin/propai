"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Star } from "lucide-react";
import type { WatchlistItem } from "@/types/database";

export default function WatchlistPage() {
  const supabase = createClient();
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [itemType, setItemType] = useState<"suburb" | "property">("suburb");
  const [itemName, setItemName] = useState("");
  const [suburb, setSuburb] = useState("");
  const [state, setState] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadItems() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from("watchlists")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setItems(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadItems();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from("watchlists").insert({
      user_id: user.id,
      item_type: itemType,
      item_name: itemName,
      suburb,
      state,
      notes,
    });
    setItemName("");
    setSuburb("");
    setState("");
    setNotes("");
    await loadItems();
  }

  if (loading) return <p className="text-gray-500">Loading watchlist...</p>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Watchlist</h1>
        <p className="text-gray-500">Save suburbs and properties to watch</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add to Watchlist</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Type</Label>
              <select
                className="flex h-10 w-full rounded-lg border border-gray-200 px-3 text-sm"
                value={itemType}
                onChange={(e) => setItemType(e.target.value as "suburb" | "property")}
              >
                <option value="suburb">Suburb</option>
                <option value="property">Property</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={itemName} onChange={(e) => setItemName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Suburb</Label>
              <Input value={suburb} onChange={(e) => setSuburb(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>State</Label>
              <Input value={state} onChange={(e) => setState(e.target.value)} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Notes</Label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <Button type="submit">Save to Watchlist</Button>
          </form>
        </CardContent>
      </Card>

      {items.length === 0 ? (
        <EmptyState
          icon={Star}
          title="Watchlist is empty"
          description="Save suburbs or properties you're researching."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card key={item.id}>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">{item.item_name}</CardTitle>
                <Badge variant="secondary">{item.item_type}</Badge>
              </CardHeader>
              <CardContent className="text-sm text-gray-600">
                {item.suburb && (
                  <p>
                    {item.suburb}
                    {item.state ? `, ${item.state}` : ""}
                  </p>
                )}
                {item.notes && <p className="mt-2">{item.notes}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
