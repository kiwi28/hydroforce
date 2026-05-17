"use client";

import { useEffect, useState, useCallback } from "react";
import { createBrowserClient } from "@/lib/pocketbase";
import { POCKETBASE_PUBLIC_URL } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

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
import toast from "react-hot-toast";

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
	const [selectedServiceId, setSelectedServiceId] = useState("");
	const [beforeFile, setBeforeFile] = useState<File | null>(null);
	const [afterFile, setAfterFile] = useState<File | null>(null);
	const [beforePreview, setBeforePreview] = useState<string | null>(null);
	const [afterPreview, setAfterPreview] = useState<string | null>(null);
	const pb = createBrowserClient();

	// Generate local preview URLs (revoked on change / unmount)
	useEffect(() => {
		if (!beforeFile) {
			setBeforePreview(null);
			return;
		}
		const url = URL.createObjectURL(beforeFile);
		setBeforePreview(url);
		return () => {
			URL.revokeObjectURL(url);
		};
	}, [beforeFile]);

	useEffect(() => {
		if (!afterFile) {
			setAfterPreview(null);
			return;
		}
		const url = URL.createObjectURL(afterFile);
		setAfterPreview(url);
		return () => {
			URL.revokeObjectURL(url);
		};
	}, [afterFile]);

	const load = useCallback(async () => {
		const [records, services] = await Promise.all([
			pb.collection("gallery_items").getFullList({ sort: "order" }),
			pb.collection("services").getFullList({ sort: "name" }),
		]);
		setItems(records as unknown as GalleryRow[]);
		setServiceOptions(services as unknown as ServiceOption[]);
	}, [pb]);

	useEffect(() => {
		load();
	}, [load]);

	const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		const form = new FormData(e.currentTarget);
		const pbFormData = new FormData();
		pbFormData.append("title", form.get("title") as string);
		pbFormData.append("description", form.get("description") as string);
		pbFormData.append(
			"order",
			(parseInt(form.get("order") as string) || 0).toString(),
		);
		pbFormData.append("active", form.get("active") === "on" ? "true" : "false");
		if (selectedServiceId && selectedServiceId !== "none") {
			pbFormData.append("service_id", selectedServiceId);
		}
		if (beforeFile) pbFormData.append("before_image", beforeFile);
		if (afterFile) pbFormData.append("after_image", afterFile);

		try {
			if (editing) {
				await pb.collection("gallery_items").update(editing.id, pbFormData);
				toast.success("Imageine actualizaă!");
			} else {
				await pb.collection("gallery_items").create(pbFormData);
				toast.success("Imageine adaugată!");
			}
			setOpen(false);
			setEditing(null);
			setBeforeFile(null);
			setAfterFile(null);
			setSelectedServiceId("");
			load();
		} catch (error) {
			toast.error("Ceva nu a mers cum trebuie" + "\n" + JSON.stringify(error));
		}
	};

	const handleDelete = async (id: string) => {
		if (confirm("Sigur ștergi această imagine?")) {
			await pb.collection("gallery_items").delete(id);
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
						if (!v) {
							setEditing(null);
							setSelectedServiceId("");
							setBeforeFile(null);
							setAfterFile(null);
						}
					}}
				>
					<DialogTrigger
						render={
							<Button className="bg-brand-blue hover:bg-brand-soft text-white" />
						}
					>
						+ Adaugă Imagine
					</DialogTrigger>
					<DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
						<DialogHeader>
							<DialogTitle>
								{editing ? "Editează" : "Adaugă"} Imagine
							</DialogTitle>
						</DialogHeader>
						<form
							onSubmit={handleSave}
							className="space-y-4 mt-4"
						>
							<div>
								<Label>Titlu</Label>
								<Input
									name="title"
									defaultValue={editing?.title}
									required
								/>
							</div>
							<div>
								<Label>Serviciu</Label>
								<select
									value={selectedServiceId}
									onChange={(e) => setSelectedServiceId(e.target.value)}
									className="mt-1 h-10 w-full rounded-lg border border-input bg-transparent px-3.5 py-2 text-sm cursor-pointer"
								>
									<option value="none">Fără serviciu</option>
									{serviceOptions.map((s) => (
										<option
											key={s.id}
											value={s.id}
										>
											{s.name}
										</option>
									))}
								</select>
							</div>
							<div>
								<Label>Descriere</Label>
								<Input
									name="description"
									defaultValue={editing?.description}
								/>
							</div>
							<div>
								<Label>Imagine Înainte</Label>
								<Input
									type="file"
									accept="image/jpeg,image/png,image/webp"
									onChange={(e) => setBeforeFile(e.target.files?.[0] || null)}
									className="mt-1 file:mr-3 file:rounded-md file:border-0 file:bg-brand-blue/10 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-brand-blue hover:file:bg-brand-blue/20"
								/>
								{(beforePreview || (editing?.before_image && !beforeFile)) && (
									<img
										src={
											beforePreview ||
											`${POCKETBASE_PUBLIC_URL}/api/files/gallery_items/${editing!.id}/${editing!.before_image}`
										}
										alt="Previzualizare înainte"
										className="mt-2 max-h-40 rounded-lg border border-border-light object-cover"
									/>
								)}
								{editing?.before_image && !beforeFile && (
									<p className="text-xs text-text-muted mt-1">
										Imagine existentă: {editing.before_image}
									</p>
								)}
							</div>
							<div>
								<Label>Imagine După</Label>
								<Input
									type="file"
									accept="image/jpeg,image/png,image/webp"
									onChange={(e) => setAfterFile(e.target.files?.[0] || null)}
									className="mt-1 file:mr-3 file:rounded-md file:border-0 file:bg-brand-blue/10 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-brand-blue hover:file:bg-brand-blue/20"
								/>
								{(afterPreview || (editing?.after_image && !afterFile)) && (
									<img
										src={
											afterPreview ||
											`${POCKETBASE_PUBLIC_URL}/api/files/gallery_items/${editing!.id}/${editing!.after_image}`
										}
										alt="Previzualizare după"
										className="mt-2 max-h-40 rounded-lg border border-border-light object-cover"
									/>
								)}
								{editing?.after_image && !afterFile && (
									<p className="text-xs text-text-muted mt-1">
										Imagine existentă: {editing.after_image}
									</p>
								)}
							</div>
							<div>
								<Label>Ordine</Label>
								<Input
									name="order"
									type="number"
									defaultValue={editing?.order ?? 0}
								/>
							</div>
							<div className="flex items-center gap-2">
								<Switch
									name="active"
									defaultChecked={editing?.active ?? true}
								/>
								<Label>Activ</Label>
							</div>
							<Button
								type="submit"
								className="w-full bg-brand-blue text-white"
							>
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
												setSelectedServiceId(item.service_id || "");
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
								<TableCell
									colSpan={6}
									className="text-center text-text-muted py-8"
								>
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
