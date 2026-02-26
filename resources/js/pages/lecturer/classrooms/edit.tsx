import { Head, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, Classroom } from '@/types';
import { index, update } from '@/routes/lecturer/classrooms';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Classrooms', href: index().url },
    { title: 'Edit', href: '#' },
];

type Props = { classroom: Classroom };

export default function EditClassroom({ classroom }: Props) {
    const { data, setData, patch, processing, errors } = useForm({ name: classroom.name });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        patch(update({ classroom: classroom.id }).url);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Classroom" />
            <div className="mx-auto max-w-lg p-6">
                <h1 className="mb-6 text-2xl font-bold">Edit Classroom</h1>
                <form onSubmit={submit} className="flex flex-col gap-5">
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="name">Classroom Name</Label>
                        <Input id="name" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                        {errors.name && <p className="text-destructive text-sm">{errors.name}</p>}
                    </div>
                    <div className="flex gap-3">
                        <Button type="submit" disabled={processing}>Save</Button>
                        <Button type="button" variant="outline" onClick={() => history.back()}>Cancel</Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
