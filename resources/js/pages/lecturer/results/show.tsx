import { Head, Link } from '@inertiajs/react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, Exam, ExamAttempt, User } from '@/types';
import { index } from '@/routes/lecturer/exams';

type Props = {
    exam: Exam;
    attempts: (ExamAttempt & { student: User; answers_count: number; open_text_pending: number })[];
    stats: {
        total_attempts: number;
        submitted: number;
        average_score: number | null;
        highest_score: number | null;
        lowest_score: number | null;
    };
};

const statusColors: Record<string, 'default' | 'secondary' | 'outline'> = {
    in_progress: 'outline',
    submitted: 'secondary',
    graded: 'default',
};

export default function ResultsShow({ exam, attempts, stats }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Exams', href: index().url },
        { title: exam.title, href: `/lecturer/exams/${exam.id}` },
        { title: 'Results', href: '#' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Results — ${exam.title}`} />
            <div className="flex flex-col gap-6 p-6">
                <h1 className="text-2xl font-bold">Results: {exam.title}</h1>

                <div className="grid gap-4 md:grid-cols-5">
                    <Card>
                        <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Total Attempts</CardTitle></CardHeader>
                        <CardContent><div className="text-2xl font-bold">{stats.total_attempts}</div></CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Submitted</CardTitle></CardHeader>
                        <CardContent><div className="text-2xl font-bold">{stats.submitted}</div></CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Avg Score %</CardTitle></CardHeader>
                        <CardContent><div className="text-2xl font-bold">{stats.average_score ?? '—'}{stats.average_score !== null ? '%' : ''}</div></CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Highest</CardTitle></CardHeader>
                        <CardContent><div className="text-2xl font-bold">{stats.highest_score ?? '—'}</div></CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Lowest</CardTitle></CardHeader>
                        <CardContent><div className="text-2xl font-bold">{stats.lowest_score ?? '—'}</div></CardContent>
                    </Card>
                </div>

                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Student</TableHead>
                                <TableHead>Score</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Pending Grading</TableHead>
                                <TableHead>Submitted</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {attempts.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-muted-foreground text-center py-8">No attempts yet.</TableCell>
                                </TableRow>
                            )}
                            {attempts.map((attempt) => (
                                <TableRow key={attempt.id}>
                                    <TableCell>
                                        <div>
                                            <p className="font-medium">{attempt.student.name}</p>
                                            <p className="text-muted-foreground text-xs">{attempt.student.email}</p>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {attempt.score !== null
                                            ? `${attempt.score} / ${attempt.max_score}`
                                            : '—'}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={statusColors[attempt.status]}>{attempt.status}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        {attempt.open_text_pending > 0 && (
                                            <Badge variant="secondary">{attempt.open_text_pending} answers</Badge>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-muted-foreground text-sm">
                                        {attempt.submitted_at ? new Date(attempt.submitted_at).toLocaleString() : '—'}
                                    </TableCell>
                                    <TableCell>
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={`/lecturer/exams/${exam.id}/attempts/${attempt.id}`}>
                                                {attempt.open_text_pending > 0 ? 'Grade' : 'View'}
                                            </Link>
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
