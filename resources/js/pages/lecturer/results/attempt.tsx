import { Head, router, useForm } from '@inertiajs/react';
import { CheckCircle, XCircle } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import type { AttemptAnswer, BreadcrumbItem, Exam, ExamAttempt, Question, QuestionOption, User } from '@/types';
import { index } from '@/routes/lecturer/exams';

type Props = {
    exam: Exam;
    attempt: ExamAttempt & { student: User };
    questions: (Question & { answer: AttemptAnswer | null; options: QuestionOption[] })[];
};

function GradeForm({ examAttemptId, answer, maxPoints }: { examAttemptId: number; answer: AttemptAnswer; maxPoints: number }) {
    const [open, setOpen] = useState(false);
    const { data, setData, patch, processing } = useForm({
        points_awarded: answer.points_awarded ?? 0,
        grader_comment: answer.grader_comment ?? '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        patch(`/lecturer/attempts/${examAttemptId}/answers/${answer.id}/grade`, {
            onSuccess: () => setOpen(false),
        });
    }

    if (!open) {
        return (
            <div className="flex items-center gap-2">
                {answer.graded_at ? (
                    <span className="text-muted-foreground text-sm">
                        {answer.points_awarded}/{maxPoints} pts
                        {answer.grader_comment && <> · <em>"{answer.grader_comment}"</em></>}
                    </span>
                ) : (
                    <span className="text-muted-foreground text-sm italic">Not graded</span>
                )}
                <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
                    {answer.graded_at ? 'Edit Grade' : 'Grade'}
                </Button>
            </div>
        );
    }

    return (
        <form onSubmit={submit} className="flex flex-col gap-3 rounded-md border p-3">
            <div className="flex items-center gap-3">
                <Label className="shrink-0">Points (0–{maxPoints})</Label>
                <Input
                    type="number"
                    min={0}
                    max={maxPoints}
                    className="w-24"
                    value={data.points_awarded}
                    onChange={(e) => setData('points_awarded', Number(e.target.value))}
                />
            </div>
            <div className="flex flex-col gap-1">
                <Label>Feedback (optional)</Label>
                <Textarea
                    rows={2}
                    value={data.grader_comment}
                    onChange={(e) => setData('grader_comment', e.target.value)}
                    placeholder="Write feedback for the student..."
                />
            </div>
            <div className="flex gap-2">
                <Button type="submit" size="sm" disabled={processing}>Save Grade</Button>
                <Button type="button" size="sm" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            </div>
        </form>
    );
}

export default function AttemptView({ exam, attempt, questions }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Exams', href: index().url },
        { title: exam.title, href: `/lecturer/exams/${exam.id}` },
        { title: 'Results', href: `/lecturer/exams/${exam.id}/results` },
        { title: attempt.student.name, href: '#' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Attempt — ${attempt.student.name}`} />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">{attempt.student.name}</h1>
                        <p className="text-muted-foreground text-sm">{attempt.student.email}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm font-medium">Score: {attempt.score ?? '—'} / {attempt.max_score ?? '—'}</p>
                        <Badge className="mt-1">{attempt.status}</Badge>
                    </div>
                </div>

                <div className="flex flex-col gap-4">
                    {questions.map((q, idx) => (
                        <Card key={q.id}>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-normal">
                                    <span className="font-semibold">Q{idx + 1}.</span> {q.body}
                                    <Badge variant="outline" className="ml-2 text-xs">{q.points} pt{q.points !== 1 ? 's' : ''}</Badge>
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
                                                        isCorrect
                                                            ? <CheckCircle className="h-4 w-4 shrink-0 text-green-500" />
                                                            : <XCircle className="h-4 w-4 shrink-0 text-red-500" />
                                                    ) : (
                                                        <div className="h-4 w-4 shrink-0 rounded-full border" />
                                                    )}
                                                    <span>{opt.body}</span>
                                                    {isCorrect && <span className="text-muted-foreground ml-auto text-xs">(correct)</span>}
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
                                        {q.answer && (
                                            <GradeForm examAttemptId={attempt.id} answer={q.answer} maxPoints={q.points} />
                                        )}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
