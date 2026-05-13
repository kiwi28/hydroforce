"use client";

import { useEffect, useState, useCallback } from "react";
import { createBrowserClient } from "@/lib/pocketbase";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface PricingRow {
  id: string;
  name: string;
  price: number;
  features: string[];
  highlighted: boolean;
  order: number;
  active: boolean;
}

export default function AdminPreturiPage() {
  const [pricings, setPricings] = useState<PricingRow[]>([]);
  const [editing, setEditing] = useState<PricingRow | null>(null);
  const [open, setOpen] = useState(false);
  const pb = createBrowserClient();

  const load = useCallback(async () => {
    const records = await pb.collection("pricing").getFullList({ sort: "order" });
    setPricings(records as unknown as PricingRow[]);
  }, [pb]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data = {
      name: form.get("name") as string,
      price: parseFloat(form.get("price") as string) || 0,
      features: (form.get("features") as string).split("\n").filter(Boolean),
      highlighted: form.get("highlighted") === "on",
      order: parseInt(form.get("order") as string) || 0,
      active: form.get("active") === "on",
    };

    if (editing) {
      await pb.collection("pricing").update(editing.id, data);
    } else {
      await pb.collection("pricing").create(data);
    }
    setOpen(false);
    setEditing(null);
    load();
  };

  const handleDelete = async (id: string) => {
    if (confirm("Sigur ștergi acest pachet de preț?")) {
      await pb.collection("pricing").delete(id);
      load();
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-navy-900">Prețuri</h1>
        <Dialog
          open={open}
          onOpenChange={(v) => {
            setOpen(v);
            if (!v) setEditing(null);
          }}
        >
          <DialogTrigger asChild>
            <Button className="bg-brand-blue hover:bg-brand-soft text-white">
              + Adaugă Pachet
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? "Editează" : "Adaugă"} Pachet</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-4 mt-4">
              <div>
                <Label>Nume</Label>
                <Input name="name" defaultValue={editing?.name} required />
              </div>
              <div>
                <Label>Preț</Label>
                <Input name="price" type="number" step="0.01" defaultValue={editing?.price} required />
              </div>
              <div>
                <Label>Facilități</Label>
                <Textarea
                  name="features"
                  defaultValue={editing?.features?.join("\n")}
                  placeholder="O facilitate pe linie..."
                  rows={5}
                />
              </div>
              <div className="flex items-center gap-2">
                <Switch name="highlighted" defaultChecked={editing?.highlighted ?? false} />
                <Label>Destinat</Label>
              </div>
              <div>
                <Label>Ordine</Label>
                <Input name="order" type="number" defaultValue={editing?.order ?? 0} />
              </div>
              <div className="flex items-center gap-2">
                <Switch name="active" defaultChecked={editing?.active ?? true} />
                <Label>Activ</Label>
              </div>
              <Button type="submit" className="w-full bg-brand-blue text-white">
                Salvează
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-xl border border-border-light bg-white overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nume</TableHead>
              <TableHead>Preț</TableHead>
              <TableHead>Facilități</TableHead>
              <TableHead>Destinat</TableHead>
              <TableHead>Ordine</TableHead>
              <TableHead>Activ</TableHead>
              <TableHead className="w-[180px]">Acțiuni</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pricings.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell>{p.price} Lei</TableCell>
                <TableCell className="max-w-[200px] truncate">
                  {p.features?.length ?? 0} facilități
                </TableCell>
                <TableCell>{p.highlighted ? "✅" : "❌"}</TableCell>
                <TableCell>{p.order}</TableCell>
                <TableCell>{p.active ? "✅" : "❌"}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditing(p);
                        setOpen(true);
                      }}
                    >
                      Editează
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(p.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      Șterge
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {pricings.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-text-muted py-8">
                  Niciun pachet de preț adăugat.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
