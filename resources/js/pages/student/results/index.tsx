import { Head, Link } from '@inertiajs/react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, ExamAttempt } from '@/types';
import { index } from '@/routes/student/results';
import { show } from '@/routes/student/results';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'My Results', href: index().url },
];

const statusColors: Record<string, 'default' | 'secondary' | 'outline'> = {
    submitted: 'secondary',
    graded: 'default',
};

type Props = { attempts: ExamAttempt[] };

export default function StudentResultsIndex({ attempts }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="My Results" />
            <div className="flex flex-col gap-6 p-6">
                <h1 className="text-2xl font-bold">My Results</h1>

                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Exam</TableHead>
                                <TableHead>Subject</TableHead>
                                <TableHead>Score</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Submitted</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {attempts.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-muted-foreground text-center py-8">
                                        No completed exams yet.
                                    </TableCell>
                                </TableRow>
                            )}
                            {attempts.map((attempt) => (
                                <TableRow key={attempt.id}>
                                    <TableCell className="font-medium">{attempt.exam?.title}</TableCell>
                                    <TableCell>{attempt.exam?.subject?.name ?? '—'}</TableCell>
                                    <TableCell>
                                        {attempt.score !== null ? `${attempt.score} / ${attempt.max_score}` : '—'}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={statusColors[attempt.status]}>{attempt.status}</Badge>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground text-sm">
                                        {attempt.submitted_at ? new Date(attempt.submitted_at).toLocaleDateString() : '—'}
                                    </TableCell>
                                    <TableCell>
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={show({ attempt: attempt.id }).url}>View</Link>
                                        </Button>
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
