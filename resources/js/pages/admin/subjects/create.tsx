import { Head, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { index, store } from '@/routes/admin/subjects';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Subjects', href: index().url },
    { title: 'Create', href: '#' },
];

export default function CreateSubject() {
    const { data, setData, post, processing, errors } = useForm({ name: '', code: '' });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post(store().url);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Add Subject" />
            <div className="mx-auto max-w-lg p-6">
                <h1 className="mb-6 text-2xl font-bold">Add Subject</h1>
                <form onSubmit={submit} className="flex flex-col gap-5">
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="name">Subject Name</Label>
                        <Input id="name" value={data.name} onChange={(e) => setData('name', e.target.value)} placeholder="e.g. Mathematics" />
                        {errors.name && <p className="text-destructive text-sm">{errors.name}</p>}
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="code">Subject Code</Label>
                        <Input id="code" value={data.code} onChange={(e) => setData('code', e.target.value.toUpperCase())} placeholder="e.g. MATH101" />
                        {errors.code && <p className="text-destructive text-sm">{errors.code}</p>}
                    </div>
                    <div className="flex gap-3">
                        <Button type="submit" disabled={processing}>Add Subject</Button>
                        <Button type="button" variant="outline" onClick={() => history.back()}>Cancel</Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
