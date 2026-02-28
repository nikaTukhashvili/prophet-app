import { prisma } from "@/lib/prisma";
import { UserRow } from "./UserRow";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      displayName: true,
      role: true,
      points: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-slate-100">Users</h1>
      <div className="overflow-x-auto rounded-lg border border-slate-700">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-700 bg-slate-800/50">
            <tr>
              <th className="px-4 py-3 text-slate-400">Name</th>
              <th className="px-4 py-3 text-slate-400">Email</th>
              <th className="px-4 py-3 text-slate-400">Role</th>
              <th className="px-4 py-3 text-slate-400">Points</th>
              <th className="px-4 py-3 text-slate-400">Joined</th>
              <th className="px-4 py-3 text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <UserRow key={user.id} user={user} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}