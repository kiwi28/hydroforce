"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@/lib/pocketbase";
import Link from "next/link";
import { Card } from "@/components/ui/card";

interface DashboardStats {
  inquiries: number;
  newInquiries: number;
  services: number;
  events: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    inquiries: 0,
    newInquiries: 0,
    services: 0,
    events: 0,
  });

  useEffect(() => {
    const pb = createBrowserClient();
    Promise.all([
      pb.collection("inquiries").getFullList(),
      pb.collection("inquiries").getFullList({ filter: 'status="nou"' }),
      pb.collection("services").getFullList({ filter: "active=true" }),
      pb.collection("calendar_events").getFullList(),
    ])
      .then(([inq, newInq, svc, evt]) => {
        setStats({
          inquiries: inq.length,
          newInquiries: newInq.length,
          services: svc.length,
          events: evt.length,
        });
      })
      .catch(() => {
        // Collections may not exist yet — show zeros
      });
  }, []);

  const statCards = [
    { label: "Cereri Totale", value: stats.inquiries, href: "/admin/cereri", color: "text-brand-blue" },
    { label: "Cereri Noi", value: stats.newInquiries, href: "/admin/cereri", color: "text-amber-500" },
    { label: "Servicii Active", value: stats.services, href: "/admin/servicii", color: "text-brand-cyan" },
    { label: "Evenimente", value: stats.events, href: "/admin/calendar", color: "text-green-500" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy-900">Dashboard</h1>
      <p className="text-sm text-text-muted mt-1">Bine ai venit în panoul de administrare</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <Card className="p-5 border-border-light hover:border-brand-blue transition-colors">
              <p className={`text-3xl font-extrabold ${stat.color}`}>{stat.value}</p>
              <p className="mt-1 text-sm text-text-muted">{stat.label}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
