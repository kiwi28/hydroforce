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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

interface GalleryRow {
  id: string;
  title: string;
  service_id: string;
  description: string;
  before_image: string;
  after_image: string;
  order: number;
  active: boolean;
}

interface ServiceOption {
  id: string;
  name: string;
}

export default function AdminGaleriePage() {
  const [items, setItems] = useState<GalleryRow[]>([]);
  const [serviceOptions, setServiceOptions] = useState<ServiceOption[]>([]);
  const [editing, setEditing] = useState<GalleryRow | null>(null);
  const [open, setOpen] = useState(false);
  const pb = createBrowserClient();

  const load = useCallback(async () => {
    const [records, services] = await Promise.all([
      pb.collection("gallery").getFullList({ sort: "order" }),
      pb.collection("services").getFullList({ sort: "name" }),
    ]);
    setItems(records as unknown as GalleryRow[]);
    setServiceOptions(services as unknown as ServiceOption[]);
  }, [pb]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data = {
      title: form.get("title") as string,
      service_id: (form.get("service_id") as string) || null,
      description: form.get("description") as string,
      before_image: form.get("before_image") as string,
      after_image: form.get("after_image") as string,
      order: parseInt(form.get("order") as string) || 0,
      active: form.get("active") === "on",
    };

    if (editing) {
      await pb.collection("gallery").update(editing.id, data);
    } else {
      await pb.collection("gallery").create(data);
    }
    setOpen(false);
    setEditing(null);
    load();
  };

  const handleDelete = async (id: string) => {
    if (confirm("Sigur ștergi această imagine?")) {
      await pb.collection("gallery").delete(id);
      load();
    }
  };

  const getServiceName = (id: string) =>
    serviceOptions.find((s) => s.id === id)?.name || "—";

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-navy-900">Galerie</h1>
        <Dialog
          open={open}
          onOpenChange={(v) => {
            setOpen(v);
            if (!v) setEditing(null);
          }}
        >
          <DialogTrigger asChild>
            <Button className="bg-brand-blue hover:bg-brand-soft text-white">
              + Adaugă Imagine
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? "Editează" : "Adaugă"} Imagine</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-4 mt-4">
              <div>
                <Label>Titlu</Label>
                <Input name="title" defaultValue={editing?.title} required />
              </div>
              <div>
                <Label>Serviciu</Label>
                <Select name="service_id" defaultValue={editing?.service_id ?? ""}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selectează serviciu" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Fără serviciu</SelectItem>
                    {serviceOptions.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Descriere</Label>
                <Input name="description" defaultValue={editing?.description} />
              </div>
              <div>
                <Label>Imagine Înainte (URL)</Label>
                <Input name="before_image" defaultValue={editing?.before_image} placeholder="https://..." />
              </div>
              <div>
                <Label>Imagine După (URL)</Label>
                <Input name="after_image" defaultValue={editing?.after_image} placeholder="https://..." />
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
              <TableHead>Titlu</TableHead>
              <TableHead>Serviciu</TableHead>
              <TableHead>Descriere</TableHead>
              <TableHead>Ordine</TableHead>
              <TableHead>Activ</TableHead>
              <TableHead className="w-[180px]">Acțiuni</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.title}</TableCell>
                <TableCell>{getServiceName(item.service_id)}</TableCell>
                <TableCell className="max-w-[200px] truncate text-text-muted">
                  {item.description || "—"}
                </TableCell>
                <TableCell>{item.order}</TableCell>
                <TableCell>{item.active ? "✅" : "❌"}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditing(item);
                        setOpen(true);
                      }}
                    >
                      Editează
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(item.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      Șterge
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-text-muted py-8">
                  Nicio imagine adăugată.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
