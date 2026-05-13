import { getActiveRecords } from "@/lib/pocketbase";
import { BUSINESS_NAME, BUSINESS_LOCATION } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function DespreNoiPage() {
  const services = await getActiveRecords("services");

  return (
    <div className="bg-white">
      <div className="bg-gradient-to-b from-navy-900 to-navy-800 px-4 py-16 text-center">
        <p className="text-sm uppercase tracking-widest text-brand-cyan">Despre Noi</p>
        <h1 className="mt-2 text-3xl font-bold text-surface-white md:text-4xl">Cine Suntem</h1>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="space-y-4 text-text-secondary leading-relaxed">
          <p>
            <strong className="text-navy-900">{BUSINESS_NAME}</strong> este o firmă
            specializată în curățenie profesională prin presiune, cu sediul în{" "}
            {BUSINESS_LOCATION}. Oferim servicii complete pentru clienți rezidențiali și
            comerciali: curățare pavaje, fațade, acoperișuri, panouri solare și covoare
            interioare prin injecție-extracție.
          </p>
          <p>
            Folosim echipamente de ultimă generație și detergenți biodegradabili,
            asigurând rezultate impecabile fără a afecta suprafețele sau mediul. Echipa
            noastră este formată din profesioniști instruiți, dedicați să ofere servicii
            de cea mai înaltă calitate.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-6 text-center">
            <div className="rounded-xl bg-surface-light p-6">
              <p className="text-4xl font-extrabold text-brand-blue">
                {services.length}+
              </p>
              <p className="text-sm text-text-muted mt-1">Servicii Disponibile</p>
            </div>
            <div className="rounded-xl bg-surface-light p-6">
              <p className="text-4xl font-extrabold text-brand-blue">100%</p>
              <p className="text-sm text-text-muted mt-1">Clienți Mulțumiți</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
