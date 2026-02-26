import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, Classroom, PaginatedData } from '@/types';
import { create, destroy, index, show } from '@/routes/lecturer/classrooms';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Classrooms', href: index().url },
];

type Props = { classrooms: PaginatedData<Classroom> };

export default function ClassroomsIndex({ classrooms }: Props) {
    function handleDelete(classroom: Classroom) {
        if (confirm(`Delete classroom "${classroom.name}"?`)) {
            router.delete(destroy({ classroom: classroom.id }).url);
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Classrooms" />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold">My Classrooms</h1>
                    <Button asChild>
                        <Link href={create().url}>
                            <Plus className="mr-2 h-4 w-4" /> New Classroom
                        </Link>
                    </Button>
                </div>

                {classrooms.data.length === 0 && (
                    <div className="text-muted-foreground rounded-lg border py-16 text-center">
                        No classrooms yet. Create your first one!
                    </div>
                )}

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {classrooms.data.map((classroom) => (
                        <Card key={classroom.id}>
                            <CardHeader className="pb-3">
                                <div className="flex items-start justify-between">
                                    <CardTitle className="text-base">{classroom.name}</CardTitle>
                                    <div className="flex gap-1">
                                        <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                                            <Link href={show({ classroom: classroom.id }).url}>
                                                <Pencil className="h-3.5 w-3.5" />
                                            </Link>
                                        </Button>
                                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDelete(classroom)}>
                                            <Trash2 className="text-destructive h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center gap-4">
                                    <div className="text-muted-foreground flex items-center gap-1 text-sm">
                                        <Users className="h-3.5 w-3.5" />
                                        {(classroom as Classroom & { students_count: number }).students_count ?? 0} students
                                    </div>
                                </div>
                                <div className="mt-3 flex flex-wrap gap-1">
                                    {classroom.subjects?.map((s) => (
                                        <Badge key={s.id} variant="secondary" className="text-xs">{s.name}</Badge>
                                    ))}
                                    {(!classroom.subjects || classroom.subjects.length === 0) && (
                                        <span className="text-muted-foreground text-xs">No subjects assigned</span>
                                    )}
                                </div>
                                <Button className="mt-4 w-full" variant="outline" size="sm" asChild>
                                    <Link href={show({ classroom: classroom.id }).url}>Manage</Link>
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
