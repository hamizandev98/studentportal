import { Head, Link } from '@inertiajs/react';
import { Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, Exam, ExamAttempt } from '@/types';
import { index, show } from '@/routes/student/exams';
import { start } from '@/routes/student/exams/attempt';
import { show as resultShow } from '@/routes/student/results';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'My Exams', href: index().url },
];

type ExamWithAttempt = Exam & { attempt: ExamAttempt | null };

function getStatusBadge(attempt: ExamAttempt | null, exam: Exam) {
    if (!attempt) {
        const now = new Date();
        if (exam.start_at && new Date(exam.start_at) > now) return <Badge variant="outline">Not started yet</Badge>;
        if (exam.end_at && new Date(exam.end_at) < now) return <Badge variant="secondary">Closed</Badge>;
        return <Badge variant="outline">Not started</Badge>;
    }
    const variants: Record<string, 'default' | 'secondary' | 'outline'> = {
        in_progress: 'outline',
        submitted: 'secondary',
        graded: 'default',
    };
    const labels: Record<string, string> = {
        in_progress: 'In Progress',
        submitted: 'Submitted',
        graded: 'Graded',
    };
    return <Badge variant={variants[attempt.status]}>{labels[attempt.status]}</Badge>;
}

export default function StudentExamsIndex({ exams }: { exams: ExamWithAttempt[] }) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="My Exams" />
            <div className="flex flex-col gap-6 p-6">
                <h1 className="text-2xl font-bold">My Exams</h1>

                {exams.length === 0 && (
                    <div className="text-muted-foreground rounded-lg border py-16 text-center">
                        No exams available yet.
                    </div>
                )}

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {exams.map((exam) => {
                        const now = new Date();
                        const windowOpen = !exam.start_at || new Date(exam.start_at) <= now;
                        const windowClosed = exam.end_at && new Date(exam.end_at) < now;
                        const canStart = !exam.attempt && windowOpen && !windowClosed;
                        const canContinue = exam.attempt?.status === 'in_progress';
                        const isDone = exam.attempt && exam.attempt.status !== 'in_progress';

                        return (
                            <Card key={exam.id}>
                                <CardHeader>
                                    <div className="flex items-start justify-between gap-2">
                                        <CardTitle className="text-base leading-snug">{exam.title}</CardTitle>
                                        {getStatusBadge(exam.attempt, exam)}
                                    </div>
                                    <p className="text-muted-foreground text-sm">{exam.subject?.name} · {exam.classroom?.name}</p>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center gap-1.5 text-sm">
                                        <Clock className="h-3.5 w-3.5" />
                                        {exam.duration_minutes} minutes
                                    </div>
                                    {exam.start_at && (
                                        <p className="text-muted-foreground mt-1 text-xs">
                                            Opens: {new Date(exam.start_at).toLocaleString()}
                                        </p>
                                    )}
                                    {exam.end_at && (
                                        <p className="text-muted-foreground text-xs">
                                            Closes: {new Date(exam.end_at).toLocaleString()}
                                        </p>
                                    )}
                                    {exam.attempt?.score !== null && exam.attempt?.score !== undefined && (
                                        <p className="mt-2 text-sm font-medium">
                                            Score: {exam.attempt.score} / {exam.attempt.max_score}
                                        </p>
                                    )}
                                </CardContent>
                                <CardFooter>
                                    {canContinue && (
                                        <Button className="w-full" asChild>
                                            <Link href={`/student/exams/${exam.id}/attempt`}>Continue Exam</Link>
                                        </Button>
                                    )}
                                    {canStart && (
                                        <Button className="w-full" asChild>
                                            <Link href={show({ exam: exam.id }).url}>Start Exam</Link>
                                        </Button>
                                    )}
                                    {isDone && exam.attempt && (
                                        <Button className="w-full" variant="outline" asChild>
                                            <Link href={resultShow({ attempt: exam.attempt.id }).url}>View Result</Link>
                                        </Button>
                                    )}
                                    {!canStart && !canContinue && !isDone && (
                                        <Button className="w-full" disabled variant="outline">
                                            {windowClosed ? 'Closed' : 'Not available yet'}
                                        </Button>
                                    )}
                                </CardFooter>
                            </Card>
                        );
                    })}
                </div>
            </div>
        </AppLayout>
    );
}
