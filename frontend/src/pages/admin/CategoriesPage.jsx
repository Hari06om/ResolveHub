import { Pencil, Plus, Tags } from 'lucide-react';
import { useState } from 'react';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import FormField from '../../components/common/FormField.jsx';
import Input from '../../components/common/Input.jsx';
import Modal from '../../components/common/Modal.jsx';
import { SkeletonRows } from '../../components/common/Skeleton.jsx';
import Switch from '../../components/common/Switch.jsx';
import Textarea from '../../components/common/Textarea.jsx';
import PageContainer, { PageHeader } from '../../components/layout/PageContainer.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useCategories, useSaveCategory } from '../../hooks/queries.js';
import { getErrorMessage, getFieldErrors } from '../../utils/errors.js';

function CategoryModal({ category, onClose }) {
  const toast = useToast();
  const save = useSaveCategory();
  const [values, setValues] = useState({ name: category?.name ?? '', description: category?.description ?? '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  const onSubmit = async (event) => {
    event.preventDefault();
    const name = values.name.trim();
    if (name.length < 2) {
      setErrors({ name: 'Name must be at least 2 characters' });
      return;
    }
    try {
      await save.mutateAsync({ id: category?._id, name, description: values.description.trim() });
      toast.success(category ? 'Category updated.' : `Category “${name}” created.`);
      onClose();
    } catch (error) {
      setErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error));
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={category ? `Edit ${category.name}` : 'New category'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={save.isPending}>
            Cancel
          </Button>
          <Button type="submit" form="category-form" loading={save.isPending}>
            {category ? 'Save changes' : 'Create category'}
          </Button>
        </>
      }
    >
      <form id="category-form" onSubmit={onSubmit} className="space-y-4" noValidate>
        {formError && <Alert variant="error">{formError}</Alert>}
        <FormField label="Name" error={errors.name} required>
          <Input value={values.name} maxLength={60} onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))} />
        </FormField>
        <FormField label="Description" error={errors.description} hint="Shown to admins; helps keep categories distinct.">
          <Textarea rows={3} maxLength={300} value={values.description} onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))} />
        </FormField>
      </form>
    </Modal>
  );
}

export default function CategoriesPage() {
  const toast = useToast();
  const { data, isLoading, error, refetch } = useCategories({ includeInactive: true });
  const save = useSaveCategory();
  const [editing, setEditing] = useState(undefined);

  const toggle = async (category, isActive) => {
    try {
      await save.mutateAsync({ id: category._id, isActive });
      toast.success(`${category.name} ${isActive ? 'enabled' : 'disabled'}.`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const categories = data?.items ?? [];

  return (
    <PageContainer>
      <PageHeader
        title="Categories"
        description="Classify incidents. Disabled categories are hidden from the ticket form but kept on existing tickets."
        actions={
          <Button icon={Plus} onClick={() => setEditing(null)}>
            New category
          </Button>
        }
      />
      <Card className="overflow-hidden">
        {isLoading ? (
          <SkeletonRows rows={5} />
        ) : error ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : categories.length === 0 ? (
          <EmptyState icon={Tags} title="No categories yet" description="Employees need at least one category to raise a ticket." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {categories.map((category) => (
              <li key={category._id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 font-medium text-navy">
                    {category.name}
                    {!category.isActive && <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-500">Disabled</span>}
                  </p>
                  <p className="text-sm text-slate-500">{category.description || 'No description'}</p>
                </div>
                <span className="text-sm text-slate-500 tabular-nums">
                  {category.ticketCount} ticket{category.ticketCount === 1 ? '' : 's'}
                </span>
                <div className="flex items-center gap-4">
                  <Switch
                    id={`category-${category._id}`}
                    checked={category.isActive}
                    disabled={save.isPending}
                    onChange={(value) => toggle(category, value)}
                    label={<span className="text-sm font-normal text-slate-600">{category.isActive ? 'Enabled' : 'Disabled'}</span>}
                  />
                  <Button size="xs" variant="secondary" icon={Pencil} onClick={() => setEditing(category)}>
                    Edit
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
      {editing !== undefined && <CategoryModal category={editing} onClose={() => setEditing(undefined)} />}
    </PageContainer>
  );
}
