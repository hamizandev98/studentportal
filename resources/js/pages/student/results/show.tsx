import { Head, Link } from '@inertiajs/react';
import { CheckCircle, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import type { AttemptAnswer, BreadcrumbItem, Exam, ExamAttempt, Question, QuestionOption } from '@/types';
import { index } from '@/routes/student/results';

type Props = {
    attempt: ExamAttempt & { exam: Exam };
    questions: (Question & { answer: AttemptAnswer | null; options: QuestionOption[] })[];
};

export default function StudentResultShow({ attempt, questions }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'My Results', href: index().url },
        { title: attempt.exam.title, href: '#' },
    ];

    const percentage = attempt.score !== null && attempt.max_score
        ? Math.round((attempt.score / attempt.max_score) * 100)
        : null;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Result — ${attempt.exam.title}`} />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">{attempt.exam.title}</h1>
                        <p className="text-muted-foreground text-sm">
                            {attempt.exam.subject?.name} · {attempt.exam.classroom?.name}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-3xl font-bold">{attempt.score ?? '—'} <span className="text-muted-foreground text-lg font-normal">/ {attempt.max_score}</span></p>
                        {percentage !== null && (
                            <p className="text-muted-foreground text-sm">{percentage}%</p>
                        )}
                        <Badge className="mt-1">{attempt.status}</Badge>
                    </div>
                </div>

                <div className="flex flex-col gap-4">
                    {questions.map((q, idx) => (
                        <Card key={q.id}>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-normal">
                                    <span className="font-semibold">Q{idx + 1}.</span> {q.body}
                                    <span className="text-muted-foreground ml-2 text-xs">{q.points} pt{q.points !== 1 ? 's' : ''}</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {q.type === 'mcq' && (
                                    <div className="flex flex-col gap-1.5">
                                        {q.options.map((opt) => {
                                            const isSelected = q.answer?.selected_option_id === opt.id;
                                            const isCorrect = opt.is_correct;
                                            return (
                                                <div key={opt.id} className={`flex items-center gap-2 rounded px-2 py-1 text-sm ${
                                                    isSelected && isCorrect ? 'bg-green-100 dark:bg-green-900/30' :
                                                    isSelected && !isCorrect ? 'bg-red-100 dark:bg-red-900/30' :
                                                    isCorrect ? 'bg-green-50 dark:bg-green-900/10' : ''
                                                }`}>
                                                    {isSelected ? (
                                                        isCorrect ? <CheckCircle className="h-4 w-4 shrink-0 text-green-500" /> : <XCircle className="h-4 w-4 shrink-0 text-red-500" />
                                                    ) : (
                                                        <div className="h-4 w-4 shrink-0 rounded-full border" />
                                                    )}
                                                    <span>{opt.body}</span>
                                                    {isCorrect && <span className="text-muted-foreground ml-auto text-xs">(correct answer)</span>}
                                                </div>
                                            );
                                        })}
                                        {!q.answer && <p className="text-muted-foreground text-sm italic">No answer given</p>}
                                    </div>
                                )}

                                {q.type === 'open_text' && (
                                    <div className="flex flex-col gap-3">
                                        <div className="bg-muted rounded-md p-3 text-sm">
                                            {q.answer?.open_text_answer || <em className="text-muted-foreground">No answer given</em>}
                                        </div>
                                        {q.answer?.points_awarded !== null && q.answer?.points_awarded !== undefined && (
                                            <div className="flex items-center gap-2 text-sm">
                                                <span className="font-medium">
                                                    Score: {q.answer.points_awarded} / {q.points} pts
                                                </span>
                                                {q.answer.grader_comment && (
                                                    <span className="text-muted-foreground">· {q.answer.grader_comment}</span>
                                                )}
                                            </div>
                                        )}
                                        {q.answer?.points_awarded === null && (
                                            <p className="text-muted-foreground text-sm italic">Awaiting grading...</p>
                                        )}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <Button variant="outline" asChild>
                    <Link href={index().url}>Back to Results</Link>
                </Button>
            </div>
        </AppLayout>
    );
}
