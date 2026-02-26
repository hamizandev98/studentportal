import { Head, Link, router } from '@inertiajs/react';
import { ClipboardList, Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, Exam, PaginatedData } from '@/types';
import { create, destroy, edit, index, show } from '@/routes/lecturer/exams';
import { show as resultsShow } from '@/routes/lecturer/exams';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Exams', href: index().url },
];

type Props = { exams: PaginatedData<Exam & { questions_count: number; attempts_count: number }> };

export default function ExamsIndex({ exams }: Props) {
    function handleDelete(exam: Exam) {
        if (confirm(`Delete exam "${exam.title}"?`)) {
            router.delete(destroy({ exam: exam.id }).url);
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="My Exams" />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold">My Exams</h1>
                    <Button asChild>
                        <Link href={create().url}>
                            <Plus className="mr-2 h-4 w-4" /> New Exam
                        </Link>
                    </Button>
                </div>

                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Title</TableHead>
                                <TableHead>Subject</TableHead>
                                <TableHead>Classroom</TableHead>
                                <TableHead>Duration</TableHead>
                                <TableHead>Questions</TableHead>
                                <TableHead>Attempts</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="w-32">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {exams.data.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={8} className="text-muted-foreground text-center py-8">
                                        No exams yet.
                                    </TableCell>
                                </TableRow>
                            )}
                            {exams.data.map((exam) => (
                                <TableRow key={exam.id}>
                                    <TableCell className="font-medium">{exam.title}</TableCell>
                                    <TableCell>{exam.subject?.name ?? '—'}</TableCell>
                                    <TableCell>{exam.classroom?.name ?? '—'}</TableCell>
                                    <TableCell>{exam.duration_minutes} min</TableCell>
                                    <TableCell>{exam.questions_count}</TableCell>
                                    <TableCell>{exam.attempts_count}</TableCell>
                                    <TableCell>
                                        <Badge variant={exam.published ? 'default' : 'secondary'}>
                                            {exam.published ? 'Published' : 'Draft'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex gap-1">
                                            <Button variant="ghost" size="icon" title="View/Edit Questions" asChild>
                                                <Link href={show({ exam: exam.id }).url}>
                                                    <ClipboardList className="h-4 w-4" />
                                                </Link>
                                            </Button>
                                            <Button variant="ghost" size="icon" title="Results" asChild>
                                                <Link href={`/lecturer/exams/${exam.id}/results`}>
                                                    <Eye className="h-4 w-4" />
                                                </Link>
                                            </Button>
                                            <Button variant="ghost" size="icon" title="Edit" asChild>
                                                <Link href={edit({ exam: exam.id }).url}>
                                                    <Pencil className="h-4 w-4" />
                                                </Link>
                                            </Button>
                                            <Button variant="ghost" size="icon" title="Delete" onClick={() => handleDelete(exam)}>
                                                <Trash2 className="text-destructive h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </AppLayout>
    );
}
