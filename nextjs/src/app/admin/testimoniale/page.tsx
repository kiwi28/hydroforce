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

interface TestimonialRow {
  id: string;
  client_name: string;
  text: string;
  rating: number;
  order: number;
  active: boolean;
}

export default function AdminTestimonialePage() {
  const [testimonials, setTestimonials] = useState<TestimonialRow[]>([]);
  const [editing, setEditing] = useState<TestimonialRow | null>(null);
  const [open, setOpen] = useState(false);
  const pb = createBrowserClient();

  const load = useCallback(async () => {
    const records = await pb.collection("testimonials").getFullList({ sort: "order" });
    setTestimonials(records as unknown as TestimonialRow[]);
  }, [pb]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data = {
      client_name: form.get("client_name") as string,
      text: form.get("text") as string,
      rating: parseInt(form.get("rating") as string) || 5,
      order: parseInt(form.get("order") as string) || 0,
      active: form.get("active") === "on",
    };

    if (editing) {
      await pb.collection("testimonials").update(editing.id, data);
    } else {
      await pb.collection("testimonials").create(data);
    }
    setOpen(false);
    setEditing(null);
    load();
  };

  const handleDelete = async (id: string) => {
    if (confirm("Sigur ștergi acest testimonial?")) {
      await pb.collection("testimonials").delete(id);
      load();
    }
  };

  const renderStars = (rating: number) => "★".repeat(rating) + "☆".repeat(5 - rating);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-navy-900">Testimoniale</h1>
        <Dialog
          open={open}
          onOpenChange={(v) => {
            setOpen(v);
            if (!v) setEditing(null);
          }}
        >
          <DialogTrigger asChild>
            <Button className="bg-brand-blue hover:bg-brand-soft text-white">
              + Adaugă Testimonial
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? "Editează" : "Adaugă"} Testimonial</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-4 mt-4">
              <div>
                <Label>Nume Client</Label>
                <Input name="client_name" defaultValue={editing?.client_name} required />
              </div>
              <div>
                <Label>Text</Label>
                <Textarea name="text" defaultValue={editing?.text} rows={4} required />
              </div>
              <div>
                <Label>Rating (1-5)</Label>
                <Input
                  name="rating"
                  type="number"
                  min={1}
                  max={5}
                  defaultValue={editing?.rating ?? 5}
                />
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
              <TableHead>Client</TableHead>
              <TableHead>Text</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Ordine</TableHead>
              <TableHead>Activ</TableHead>
              <TableHead className="w-[180px]">Acțiuni</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {testimonials.map((t) => (
              <TableRow key={t.id}>
                <TableCell className="font-medium">{t.client_name}</TableCell>
                <TableCell className="max-w-[250px] truncate text-text-muted">
                  {t.text}
                </TableCell>
                <TableCell className="text-yellow-500">{renderStars(t.rating)}</TableCell>
                <TableCell>{t.order}</TableCell>
                <TableCell>{t.active ? "✅" : "❌"}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditing(t);
                        setOpen(true);
                      }}
                    >
                      Editează
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(t.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      Șterge
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {testimonials.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-text-muted py-8">
                  Niciun testimonial adăugat.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
