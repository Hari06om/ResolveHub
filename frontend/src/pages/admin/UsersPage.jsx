import { Pencil, Power, Search, UserPlus, Users } from 'lucide-react';
import { useState } from 'react';
import Avatar from '../../components/common/Avatar.jsx';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Input from '../../components/common/Input.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Select from '../../components/common/Select.jsx';
import { SkeletonRows } from '../../components/common/Skeleton.jsx';
import PageContainer, { PageHeader } from '../../components/layout/PageContainer.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import UserFormModal from '../../features/users/UserFormModal.jsx';
import { useSaveUser, useUsers } from '../../hooks/queries.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { ROLE_LABELS } from '../../utils/constants.js';
import { getErrorMessage } from '../../utils/errors.js';
import { formatDate } from '../../utils/format.js';

const ROLE_STYLE = {
  admin: 'bg-navy text-white',
  agent: 'bg-primary-soft text-primary',
  employee: 'bg-slate-100 text-slate-700',
};

export default function UsersPage() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const debounced = useDebounce(search);
  const { data, isLoading, error, refetch } = useUsers({ search: debounced, role, isActive: status, page, limit: 10 });
  const save = useSaveUser();
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [confirm, setConfirm] = useState(null);

  const toggleActive = async () => {
    try {
      await save.mutateAsync({ id: confirm._id, isActive: !confirm.isActive });
      toast.success(`${confirm.name} has been ${confirm.isActive ? 'deactivated' : 'activated'}.`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setConfirm(null);
    }
  };

  const users = data?.items ?? [];

  return (
    <PageContainer>
      <PageHeader
        title="Users"
        description="Manage every account: roles, departments and access."
        actions={
          <Button icon={UserPlus} onClick={() => setCreating(true)}>
            Add user
          </Button>
        }
      />
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row">
          <Input
            type="search"
            icon={Search}
            className="sm:max-w-xs"
            placeholder="Search name, email or department"
            aria-label="Search users"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Select
              aria-label="Filter by role"
              size="sm"
              className="sm:w-40"
              placeholder="All roles"
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                setPage(1);
              }}
              options={Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label }))}
            />
            <Select
              aria-label="Filter by account status"
              size="sm"
              className="sm:w-36"
              placeholder="Any status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              options={[
                { value: 'true', label: 'Active' },
                { value: 'false', label: 'Deactivated' },
              ]}
            />
          </div>
        </div>
        {isLoading ? (
          <SkeletonRows />
        ) : error ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : users.length === 0 ? (
          <EmptyState icon={Users} title="No users match" description="Try a different search or filter." />
        ) : (
          <div className="scrollbar-thin overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-sm">
              <thead className="bg-slate-50/70 text-left text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-2.5">User</th>
                  <th className="px-4 py-2.5">Role</th>
                  <th className="px-4 py-2.5">Department</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Joined</th>
                  <th className="px-5 py-2.5 text-right">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const isMe = u._id === me._id;
                  return (
                    <tr key={u._id}>
                      <td className="px-5 py-3">
                        <span className="flex items-center gap-3">
                          <Avatar name={u.name} size="sm" />
                          <span className="min-w-0">
                            <span className="block font-medium text-navy">
                              {u.name} {isMe && <span className="text-xs font-normal text-slate-400">(you)</span>}
                            </span>
                            <span className="block text-xs text-slate-500">{u.email}</span>
                          </span>
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${ROLE_STYLE[u.role]}`}>{ROLE_LABELS[u.role]}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{u.department || '—'}</td>
                      <td className="px-4 py-3">
                        {u.isActive ? (
                          <span className="text-xs font-medium text-success">Active</span>
                        ) : (
                          <span className="text-xs font-medium text-slate-500">Deactivated</span>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-slate-600">{formatDate(u.createdAt)}</td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-2">
                          <Button size="xs" variant="secondary" icon={Pencil} onClick={() => setEditing(u)}>
                            Edit
                          </Button>
                          {!isMe && (
                            <Button size="xs" variant={u.isActive ? 'danger-soft' : 'secondary'} icon={Power} onClick={() => setConfirm(u)}>
                              {u.isActive ? 'Deactivate' : 'Activate'}
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <Pagination pagination={data?.pagination} onPageChange={setPage} />
      </Card>

      {creating && <UserFormModal open onClose={() => setCreating(false)} />}
      {editing && <UserFormModal open user={editing} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        onConfirm={toggleActive}
        loading={save.isPending}
        tone={confirm?.isActive ? 'danger' : 'primary'}
        title={confirm?.isActive ? `Deactivate ${confirm?.name}?` : `Activate ${confirm?.name}?`}
        confirmLabel={confirm?.isActive ? 'Deactivate' : 'Activate'}
        message={
          confirm?.isActive
            ? 'The user is signed out immediately and cannot sign in until reactivated. Their tickets and history are kept.'
            : 'The user will be able to sign in again.'
        }
      />
    </PageContainer>
  );
}
