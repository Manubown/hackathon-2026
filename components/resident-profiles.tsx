"use client";

import { useEffect, useState } from "react";
import type { Order, Resident, World } from "@/lib/types";

function Profile({ resident, orders }: { resident: Resident; orders: Order[] }) {
  const vitals = resident.baselineVitals;
  return (
    <article className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
      <header className="flex items-baseline justify-between gap-3">
        <h3 className="text-base font-semibold">{resident.name}</h3>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Room {resident.room} · {resident.age}
        </p>
      </header>
      <p className="mt-2 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
        {resident.notes}
      </p>
      <dl className="mt-3 grid gap-3 text-sm">
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Diagnoses
          </dt>
          <dd className="mt-1">{resident.diagnoses.join(" · ")}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Usual for this resident
          </dt>
          <dd className="mt-1">{resident.usual.join(" · ")}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Doctor&apos;s orders
          </dt>
          <dd className="mt-1">
            <ul>
              {orders.map((order) => (
                <li key={order.id}>
                  {order.text}
                  {order.prn
                    ? `, as needed for ${order.prn.reason}, max ${order.prn.maxPerDay} a day`
                    : `, ${order.schedule}`}
                </li>
              ))}
            </ul>
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Baseline vitals
          </dt>
          <dd className="mt-1 text-zinc-700 dark:text-zinc-300">
            BP {vitals.bloodPressure} · pulse {vitals.pulse} · resp{" "}
            {vitals.respiratoryRate} · {vitals.temperatureC.toFixed(1)}°C · SpO2{" "}
            {vitals.spo2}%
          </dd>
        </div>
      </dl>
    </article>
  );
}

export function ResidentProfiles() {
  const [world, setWorld] = useState<World | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/state", { cache: "no-store", signal: controller.signal })
      .then((res) => res.json())
      .then(setWorld)
      .catch(() => {});
    return () => controller.abort();
  }, []);

  return (
    <section>
      <h2 className="text-sm font-medium text-teal-700 dark:text-teal-300">
        Resident profiles
      </h2>
      <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        Invented charts for this floor. The agent reads the same profiles.
      </p>
      <div className="mt-4 flex flex-col gap-3">
        {world?.residents.map((resident) => (
          <Profile
            key={resident.id}
            resident={resident}
            orders={world.orders.filter((o) => o.residentId === resident.id && !o.stoppedAt)}
          />
        ))}
      </div>
    </section>
  );
}
