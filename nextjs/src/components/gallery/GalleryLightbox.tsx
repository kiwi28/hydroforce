"use client";

import { useState, useEffect, useCallback } from "react";
import { POCKETBASE_PUBLIC_URL } from "@/lib/constants";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

interface GalleryItem {
	id: string;
	title: string;
	before_image: string;
	after_image: string;
	description: string;
}

function getImageUrl(item: GalleryItem, field: "before_image" | "after_image") {
	return `${POCKETBASE_PUBLIC_URL}/api/files/gallery_items/${item.id}/${item[field]}`;
}

export default function GalleryLightbox({ items }: { items: GalleryItem[] }) {
	// Which gallery item is open (null = closed)
	const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
	// 0 = before, 1 = after
	const [subIndex, setSubIndex] = useState<0 | 1>(0);

	const open = useCallback((idx: number) => {
		setSelectedIndex(idx);
		setSubIndex(0);
	}, []);

	const close = useCallback(() => setSelectedIndex(null), []);

	const goNext = useCallback(() => {
		setSubIndex((prev) => (prev === 0 ? 1 : 0));
	}, []);

	const goPrev = useCallback(() => {
		setSubIndex((prev) => (prev === 0 ? 1 : 0));
	}, []);

	// Keyboard navigation
	useEffect(() => {
		if (selectedIndex === null) return;
		const handleKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") close();
			if (e.key === "ArrowRight") goNext();
			if (e.key === "ArrowLeft") goPrev();
		};
		window.addEventListener("keydown", handleKey);
		return () => window.removeEventListener("keydown", handleKey);
	}, [selectedIndex, close, goNext, goPrev]);

	// Lock body scroll when lightbox is open
	useEffect(() => {
		if (selectedIndex !== null) {
			document.body.style.overflow = "hidden";
		} else {
			document.body.style.overflow = "";
		}
		return () => {
			document.body.style.overflow = "";
		};
	}, [selectedIndex]);

	const currentItem =
		selectedIndex !== null ? items[selectedIndex] : null;
	const isBefore = subIndex === 0;

	return (
		<>
			<div className="grid gap-8 md:grid-cols-2">
				{items.map((item, idx) => (
					<button
						key={item.id}
						type="button"
						onClick={() => open(idx)}
						className="text-left rounded-2xl border border-border-light overflow-hidden cursor-pointer
							hover:shadow-lg hover:shadow-navy-900/10 transition-shadow
							focus-visible:outline-2 focus-visible:outline-brand-blue"
					>
						<div className="grid grid-cols-2">
							<div className="relative">
								<img
									src={getImageUrl(item, "before_image")}
									alt="Înainte"
									className="h-60 w-full object-cover"
								/>
								<span className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
									Înainte
								</span>
							</div>
							<div className="relative">
								<img
									src={getImageUrl(item, "after_image")}
									alt="După"
									className="h-60 w-full object-cover"
								/>
								<span className="absolute top-2 right-2 bg-brand-blue text-white text-xs px-2 py-1 rounded">
									După
								</span>
							</div>
						</div>
						<div className="p-4">
							<h3 className="font-semibold text-navy-900">
								{item.title}
							</h3>
							{item.description && (
								<p className="text-sm text-text-muted mt-1">
									{item.description}
								</p>
							)}
						</div>
					</button>
				))}
			</div>

			{/* Lightbox — 1 image per slide, 2 slides per item */}
			{currentItem && (
				<div
					className="fixed inset-0 z-50 bg-black/95"
					onClick={close}
				>
					{/* Close button */}
					<button
						type="button"
						onClick={close}
						className="absolute top-4 right-4 z-10 rounded-full bg-white/10 p-2 text-white
							hover:bg-white/20 transition-colors"
						aria-label="Închide galeria"
					>
						<X className="h-6 w-6" />
					</button>

					{/* Previous */}
					<button
						type="button"
						onClick={(e) => {
							e.stopPropagation();
							goPrev();
						}}
						className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 z-10 rounded-full bg-white/10 p-2 text-white
							hover:bg-white/20 transition-colors"
						aria-label="Imaginea anterioară"
					>
						<ChevronLeft className="h-8 w-8" />
					</button>

					{/* Next */}
					<button
						type="button"
						onClick={(e) => {
							e.stopPropagation();
							goNext();
						}}
						className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 z-10 rounded-full bg-white/10 p-2 text-white
							hover:bg-white/20 transition-colors"
						aria-label="Imaginea următoare"
					>
						<ChevronRight className="h-8 w-8" />
					</button>

					{/* Image — fills screen, padded around controls */}
					<div
						className="absolute inset-x-0 top-14 bottom-16
							mx-12 md:mx-20"
						onClick={(e) => e.stopPropagation()}
					>
						<img
							src={getImageUrl(
								currentItem,
								isBefore ? "before_image" : "after_image",
							)}
							alt={isBefore ? "Înainte" : "După"}
							className="w-full h-full object-contain"
						/>
						<span
							className={`absolute top-3 left-3 text-sm px-3 py-1 rounded text-white ${
								isBefore ? "bg-black/60" : "bg-brand-blue"
							}`}
						>
							{isBefore ? "Înainte" : "După"}
						</span>
					</div>

					{/* Title and counter */}
					<div className="absolute bottom-4 inset-x-0 text-center">
						<h3 className="text-lg font-semibold text-white">
							{currentItem.title}
						</h3>
						<p className="text-sm text-white/60 mt-1">
							{subIndex + 1} / 2
						</p>
					</div>
				</div>
			)}
		</>
	);
}
