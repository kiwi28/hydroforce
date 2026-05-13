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

interface FaqRow {
  id: string;
  question: string;
  answer: string;
  order: number;
  active: boolean;
}

export default function AdminFaqPage() {
  const [faqs, setFaqs] = useState<FaqRow[]>([]);
  const [editing, setEditing] = useState<FaqRow | null>(null);
  const [open, setOpen] = useState(false);
  const pb = createBrowserClient();

  const load = useCallback(async () => {
    const records = await pb.collection("faq").getFullList({ sort: "order" });
    setFaqs(records as unknown as FaqRow[]);
  }, [pb]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data = {
      question: form.get("question") as string,
      answer: form.get("answer") as string,
      order: parseInt(form.get("order") as string) || 0,
      active: form.get("active") === "on",
    };

    if (editing) {
      await pb.collection("faq").update(editing.id, data);
    } else {
      await pb.collection("faq").create(data);
    }
    setOpen(false);
    setEditing(null);
    load();
  };

  const handleDelete = async (id: string) => {
    if (confirm("Sigur ștergi această întrebare?")) {
      await pb.collection("faq").delete(id);
      load();
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-navy-900">Întrebări Frecvente</h1>
        <Dialog
          open={open}
          onOpenChange={(v) => {
            setOpen(v);
            if (!v) setEditing(null);
          }}
        >
          <DialogTrigger asChild>
            <Button className="bg-brand-blue hover:bg-brand-soft text-white">
              + Adaugă Întrebare
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? "Editează" : "Adaugă"} Întrebare</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-4 mt-4">
              <div>
                <Label>Întrebare</Label>
                <Input name="question" defaultValue={editing?.question} required />
              </div>
              <div>
                <Label>Răspuns</Label>
                <Textarea name="answer" defaultValue={editing?.answer} rows={4} required />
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
              <TableHead>Întrebare</TableHead>
              <TableHead>Răspuns</TableHead>
              <TableHead>Ordine</TableHead>
              <TableHead>Activ</TableHead>
              <TableHead className="w-[180px]">Acțiuni</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {faqs.map((faq) => (
              <TableRow key={faq.id}>
                <TableCell className="font-medium max-w-[250px] truncate">
                  {faq.question}
                </TableCell>
                <TableCell className="max-w-[300px] truncate text-text-muted">
                  {faq.answer}
                </TableCell>
                <TableCell>{faq.order}</TableCell>
                <TableCell>{faq.active ? "✅" : "❌"}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditing(faq);
                        setOpen(true);
                      }}
                    >
                      Editează
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(faq.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      Șterge
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {faqs.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-text-muted py-8">
                  Nicio întrebare adăugată.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
