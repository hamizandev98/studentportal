import { router } from '@inertiajs/react';
import axios from 'axios';
import { AlertTriangle, Clock } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import ExamLayout from '@/layouts/exam-layout';
import type { AttemptAnswer, Exam, ExamAttempt, Question, QuestionOption } from '@/types';
import { answer as saveAnswerRoute, submit as submitRoute } from '@/routes/student/exams/attempt';

type Props = {
    exam: Exam;
    attempt: ExamAttempt;
    questions: (Question & { options: QuestionOption[]; saved_answer: AttemptAnswer | null })[];
    timeRemainingSeconds: number;
};

function formatTime(seconds: number) {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

export default function ExamAttemptPage({ exam, attempt, questions, timeRemainingSeconds }: Props) {
    const [secondsLeft, setSecondsLeft] = useState(timeRemainingSeconds);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [answers, setAnswers] = useState<Record<number, { selected_option_id?: number; open_text_answer?: string }>>(
        () => {
            const initial: Record<number, { selected_option_id?: number; open_text_answer?: string }> = {};
            questions.forEach((q) => {
                if (q.saved_answer) {
                    initial[q.id] = {
                        selected_option_id: q.saved_answer.selected_option_id ?? undefined,
                        open_text_answer: q.saved_answer.open_text_answer ?? undefined,
                    };
                }
            });
            return initial;
        }
    );
    const submitting = useRef(false);

    const doSubmit = useCallback(() => {
        if (submitting.current) return;
        submitting.current = true;
        router.post(submitRoute({ exam: exam.id }).url);
    }, [exam.id]);

    // Countdown timer
    useEffect(() => {
        if (secondsLeft <= 0) {
            doSubmit();
            return;
        }
        const interval = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
        return () => clearInterval(interval);
    }, [secondsLeft, doSubmit]);

    // Warn on navigation away
    useEffect(() => {
        const handler = (e: BeforeUnloadEvent) => {
            e.preventDefault();
            e.returnValue = '';
        };
        window.addEventListener('beforeunload', handler);
        return () => window.removeEventListener('beforeunload', handler);
    }, []);

    function saveAnswer(questionId: number, payload: { selected_option_id?: number; open_text_answer?: string }) {
        setAnswers((prev) => ({ ...prev, [questionId]: payload }));
        axios.patch(saveAnswerRoute({ exam: exam.id }).url, { question_id: questionId, ...payload })
            .then((res) => { if (res.data?.expired) doSubmit(); });
    }

    const timerDanger = secondsLeft <= 60;

    return (
        <ExamLayout title={exam.title}>
            {/* Sticky header */}
            <div className="bg-background/80 sticky top-0 z-10 mb-6 flex items-center justify-between rounded-lg border px-4 py-2 shadow-sm backdrop-blur">
                <div>
                    <p className="font-semibold">{exam.title}</p>
                    <p className="text-muted-foreground text-xs">{questions.length} questions</p>
                </div>
                <div className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-mono font-semibold ${
                    timerDanger ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-muted'
                }`}>
                    <Clock className="h-4 w-4" />
                    {formatTime(secondsLeft)}
                </div>
            </div>

            {/* Questions */}
            <div className="flex flex-col gap-6">
                {questions.map((q, idx) => (
                    <Card key={q.id}>
                        <CardHeader className="pb-3">
                            <div className="flex items-start gap-2">
                                <span className="text-muted-foreground text-sm font-medium shrink-0">Q{idx + 1}.</span>
                                <div className="flex-1">
                                    <p className="text-sm leading-relaxed">{q.body}</p>
                                    <div className="mt-1 flex items-center gap-2">
                                        <Badge variant={q.type === 'mcq' ? 'default' : 'secondary'} className="text-xs">
                                            {q.type === 'mcq' ? 'Multiple Choice' : 'Open Text'}
                                        </Badge>
                                        <span className="text-muted-foreground text-xs">{q.points} pt{q.points !== 1 ? 's' : ''}</span>
                                    </div>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {q.type === 'mcq' && (
                                <RadioGroup
                                    value={answers[q.id]?.selected_option_id?.toString() ?? ''}
                                    onValueChange={(v) => saveAnswer(q.id, { selected_option_id: Number(v) })}
                                >
                                    {q.options.map((opt) => (
                                        <div key={opt.id} className="flex items-center gap-2">
                                            <RadioGroupItem value={opt.id.toString()} id={`opt-${opt.id}`} />
                                            <Label htmlFor={`opt-${opt.id}`} className="cursor-pointer font-normal">
                                                {opt.body}
                                            </Label>
                                        </div>
                                    ))}
                                </RadioGroup>
                            )}

                            {q.type === 'open_text' && (
                                <Textarea
                                    rows={4}
                                    placeholder="Write your answer here..."
                                    defaultValue={answers[q.id]?.open_text_answer ?? ''}
                                    onBlur={(e) => saveAnswer(q.id, { open_text_answer: e.target.value })}
                                />
                            )}
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Submit */}
            <div className="mt-8 flex justify-end">
                <Button size="lg" onClick={() => setConfirmOpen(true)}>
                    Submit Exam
                </Button>
            </div>

            {/* Confirm dialog */}
            <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Submit Exam?</DialogTitle>
                    </DialogHeader>
                    <div className="flex items-start gap-2 text-sm">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                        <p>Once submitted, you cannot go back. Make sure you have answered all questions.</p>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setConfirmOpen(false)}>Cancel</Button>
                        <Button onClick={doSubmit}>Yes, Submit</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </ExamLayout>
    );
}
