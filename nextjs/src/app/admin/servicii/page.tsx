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

interface ServiceRow {
  id: string;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  icon: string;
  order: number;
  active: boolean;
}

const emptyService: Omit<ServiceRow, "id"> = {
  name: "",
  slug: "",
  short_description: "",
  description: "",
  icon: "",
  order: 0,
  active: true,
};

export default function AdminServiciiPage() {
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [editing, setEditing] = useState<ServiceRow | null>(null);
  const [open, setOpen] = useState(false);
  const pb = createBrowserClient();

  const load = useCallback(async () => {
    const records = await pb.collection("services").getFullList({ sort: "order" });
    setServices(records as unknown as ServiceRow[]);
  }, [pb]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data = {
      name: form.get("name") as string,
      slug: (form.get("slug") as string).toLowerCase().replace(/\s+/g, "-"),
      short_description: form.get("short_description") as string,
      description: form.get("description") as string,
      icon: form.get("icon") as string,
      order: parseInt(form.get("order") as string) || 0,
      active: form.get("active") === "on",
    };

    if (editing) {
      await pb.collection("services").update(editing.id, data);
    } else {
      await pb.collection("services").create(data);
    }
    setOpen(false);
    setEditing(null);
    load();
  };

  const handleDelete = async (id: string) => {
    if (confirm("Sigur ștergi acest serviciu?")) {
      await pb.collection("services").delete(id);
      load();
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-navy-900">Servicii</h1>
        <Dialog
          open={open}
          onOpenChange={(v) => {
            setOpen(v);
            if (!v) setEditing(null);
          }}
        >
          <DialogTrigger asChild>
            <Button className="bg-brand-blue hover:bg-brand-soft text-white">
              + Adaugă Serviciu
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? "Editează" : "Adaugă"} Serviciu</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-4 mt-4">
              <div>
                <Label>Nume</Label>
                <Input name="name" defaultValue={editing?.name} required />
              </div>
              <div>
                <Label>Slug</Label>
                <Input name="slug" defaultValue={editing?.slug} required />
              </div>
              <div>
                <Label>Descriere Scurtă</Label>
                <Input name="short_description" defaultValue={editing?.short_description} />
              </div>
              <div>
                <Label>Descriere Completă</Label>
                <Textarea name="description" defaultValue={editing?.description} rows={4} />
              </div>
              <div>
                <Label>Icon (emoji)</Label>
                <Input name="icon" defaultValue={editing?.icon} placeholder="🧹" />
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
              <TableHead>Icon</TableHead>
              <TableHead>Nume</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Ordine</TableHead>
              <TableHead>Activ</TableHead>
              <TableHead className="w-[180px]">Acțiuni</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {services.map((svc) => (
              <TableRow key={svc.id}>
                <TableCell className="text-xl">{svc.icon || "—"}</TableCell>
                <TableCell className="font-medium">{svc.name}</TableCell>
                <TableCell className="text-text-muted">{svc.slug}</TableCell>
                <TableCell>{svc.order}</TableCell>
                <TableCell>{svc.active ? "✅" : "❌"}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditing(svc);
                        setOpen(true);
                      }}
                    >
                      Editează
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(svc.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      Șterge
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {services.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-text-muted py-8">
                  Niciun serviciu adăugat.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
