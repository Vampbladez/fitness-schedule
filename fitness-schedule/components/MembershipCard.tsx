import type { Membership } from "@/lib/api";

type Props = {
  membership: Membership | null;
};

export default function MembershipCard({ membership }: Props) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-4">
      <h2 className="mb-2 text-lg font-semibold">Мой абонемент</h2>

      {membership ? (
        <dl className="grid gap-2 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-gray-500">Тариф</dt>
            <dd className="font-medium">{membership.planTitle}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Действует до</dt>
            <dd className="font-medium">
              {new Date(membership.endDate).toLocaleDateString("ru-RU")}
            </dd>
          </div>
          <div>
            <dt className="text-gray-500">Осталось занятий</dt>
            <dd className="font-medium">
              {membership.visitsLeft ?? "Безлимит"}
            </dd>
          </div>
        </dl>
      ) : (
        <p className="text-sm text-gray-500">Нет активного абонемента</p>
      )}
    </section>
  );
}
