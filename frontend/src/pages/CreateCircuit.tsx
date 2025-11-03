import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatEther, parseEther } from "viem";
import { useCreateCircuit } from "@/hooks/useCircuit";
import { toast as sonnerToast } from "sonner";

const CreateCircuit = () => {
  const navigate = useNavigate();
  const { createCircuit, isPending } = useCreateCircuit();
  const [form, setForm] = useState({
    id: "",
    headline: "",
    entryFee: "0.01",
    durationHours: "24",
    matchLabels: "Blaze vs Echo\nEcho vs Void"
  });

  const matchLabelArray = useMemo(
    () => form.matchLabels.split("\n").map((label) => label.trim()).filter(Boolean),
    [form.matchLabels]
  );

  const handleCreate = async () => {
    if (!form.id.trim() || matchLabelArray.length < 2) {
      sonnerToast.error("Provide ID and at least two matches");
      return;
    }
    try {
      await createCircuit(
        form.id.trim(),
        form.headline.trim() || form.id,
        parseEther(form.entryFee || "0"),
        BigInt(Math.max(1, Number(form.durationHours)) * 3600),
        matchLabelArray
      );
      sonnerToast.success("Circuit created successfully! Redirecting...");
      setTimeout(() => navigate("/circuits"), 1500);
    } catch (error) {
      sonnerToast.error(error instanceof Error ? error.message : "Failed to create circuit");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 pt-24 pb-10">
        <Card className="p-6 space-y-4 max-w-2xl mx-auto">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">Create Prediction Circuit</h2>
            <p className="text-sm text-muted-foreground">
              Set up a new prediction circuit with custom matches and entry fee
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <Input
              placeholder="Circuit ID (e.g. nba-finals-2025)"
              value={form.id}
              onChange={(e) => setForm((prev) => ({ ...prev, id: e.target.value }))}
            />
            <Input
              placeholder="Headline (optional)"
              value={form.headline}
              onChange={(e) => setForm((prev) => ({ ...prev, headline: e.target.value }))}
            />
            <Input
              placeholder="Entry fee (ETH)"
              value={form.entryFee}
              onChange={(e) => setForm((prev) => ({ ...prev, entryFee: e.target.value }))}
            />
            <Input
              placeholder="Duration (hours)"
              type="number"
              min="1"
              value={form.durationHours}
              onChange={(e) => setForm((prev) => ({ ...prev, durationHours: e.target.value }))}
            />
            <Textarea
              className="md:col-span-2"
              rows={6}
              placeholder="Match labels (one per line)&#10;Example:&#10;Game 1: Warriors vs Lakers&#10;Game 2: Celtics vs Heat&#10;Game 3: Nuggets vs Suns"
              value={form.matchLabels}
              onChange={(e) => setForm((prev) => ({ ...prev, matchLabels: e.target.value }))}
            />
          </div>

          <div className="flex gap-3">
            <Button
              onClick={handleCreate}
              disabled={isPending}
              className="flex-1"
            >
              {isPending ? "Creating..." : "Create Circuit"}
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/circuits")}
            >
              Cancel
            </Button>
          </div>
        </Card>
      </main>
    </div>
  );
};

export default CreateCircuit;
