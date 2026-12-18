"use client";

import { useLiveState } from "@/components/live-state";
import type { Order, Resident } from "@/lib/types";

function Profile({ resident, orders }: { resident: Resident; orders: Order[] }) {
  const vitals = resident.baselineVitals;
  return (
    <article className="profile">
      <header>
        <h3>
          {resident.name} · Room {resident.room}
        </h3>
        <p className="fact">{resident.age}</p>
      </header>
      <p>{resident.notes}</p>
      <dl>
        <div>
          <dt>Diagnoses</dt>
          <dd>{resident.diagnoses.join(" · ")}</dd>
        </div>
        <div>
          <dt>Usual for this resident</dt>
          <dd>{resident.usual.join(" · ")}</dd>
        </div>
        <div>
          <dt>Doctor&apos;s orders</dt>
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
          <dt>Baseline vitals</dt>
          <dd>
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
  const { world } = useLiveState();

  return (
    <section className="region">
      <h2>Resident profiles</h2>
      <p className="lede">Invented charts for this floor. The agent reads the same profiles.</p>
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
