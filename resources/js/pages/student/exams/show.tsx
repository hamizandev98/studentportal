import { Head, router } from '@inertiajs/react';
import { AlertTriangle, Clock, FileQuestion } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, Exam, ExamAttempt } from '@/types';
import { index } from '@/routes/student/exams';
import { start } from '@/routes/student/exams/attempt';

type Props = { exam: Exam; attempt: ExamAttempt | null; questionsCount: number };

export default function StudentExamShow({ exam, attempt, questionsCount }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'My Exams', href: index().url },
        { title: exam.title, href: '#' },
    ];

    function handleStart() {
        router.post(start({ exam: exam.id }).url);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={exam.title} />
            <div className="mx-auto max-w-2xl p-6">
                <Card>
                    <CardHeader>
                        <CardTitle>{exam.title}</CardTitle>
                        <p className="text-muted-foreground text-sm">{exam.subject?.name} · {exam.classroom?.name}</p>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4">
                        {exam.description && <p className="text-sm">{exam.description}</p>}

                        <Separator />

                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex items-center gap-2 text-sm">
                                <Clock className="text-muted-foreground h-4 w-4" />
                                <div>
                                    <p className="font-medium">{exam.duration_minutes} minutes</p>
                                    <p className="text-muted-foreground text-xs">Time limit</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                                <FileQuestion className="text-muted-foreground h-4 w-4" />
                                <div>
                                    <p className="font-medium">{questionsCount} questions</p>
                                    <p className="text-muted-foreground text-xs">Total questions</p>
                                </div>
                            </div>
                        </div>

                        {(exam.start_at || exam.end_at) && (
                            <div className="bg-muted rounded-md p-3 text-sm">
                                {exam.start_at && <p>Opens: {new Date(exam.start_at).toLocaleString()}</p>}
                                {exam.end_at && <p>Closes: {new Date(exam.end_at).toLocaleString()}</p>}
                            </div>
                        )}

                        <div className="bg-amber-50 dark:bg-amber-900/20 flex items-start gap-2 rounded-md p-3 text-sm">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                            <p className="text-amber-800 dark:text-amber-200">
                                Once you start, the timer begins and cannot be paused.
                                The exam will auto-submit when time runs out.
                            </p>
                        </div>

                        <Button className="w-full" size="lg" onClick={handleStart}>
                            Begin Exam
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
