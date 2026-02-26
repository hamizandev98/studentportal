import { Head, Link, router, useForm } from '@inertiajs/react';
import { EyeOff, Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, Exam, Question, QuestionOption } from '@/types';
import { index, show, publish, unpublish } from '@/routes/lecturer/exams';
import { store as storeQuestion, update as updateQuestion, destroy as destroyQuestion } from '@/routes/lecturer/exams/questions';
import { store as storeOption, update as updateOption, destroy as destroyOption } from '@/routes/lecturer/exams/questions/options';

type Props = { exam: Exam; questions: Question[] };

function QuestionForm({
    examId,
    question,
    onClose,
}: {
    examId: number;
    question?: Question;
    onClose: () => void;
}) {
    const isEdit = !!question;
    const { data, setData, post, patch, processing, errors } = useForm({
        body: question?.body ?? '',
        type: question?.type ?? 'mcq',
        points: question?.points ?? 1,
        order: question?.order ?? 0,
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        if (isEdit) {
            patch(updateQuestion({ exam: examId, question: question!.id }).url, { onSuccess: onClose });
        } else {
            post(storeQuestion({ exam: examId }).url, { onSuccess: onClose });
        }
    }

    return (
        <form onSubmit={submit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
                <Label>Question</Label>
                <Textarea value={data.body} onChange={(e) => setData('body', e.target.value)} rows={3} />
                {errors.body && <p className="text-destructive text-sm">{errors.body}</p>}
            </div>
            <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-1.5">
                    <Label>Type</Label>
                    <Select value={data.type} onValueChange={(v: 'mcq' | 'open_text') => setData('type', v)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="mcq">Multiple Choice</SelectItem>
                            <SelectItem value="open_text">Open Text</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                    <Label>Points</Label>
                    <Input type="number" min={1} max={100} value={data.points} onChange={(e) => setData('points', Number(e.target.value))} />
                </div>
                <div className="flex flex-col gap-1.5">
                    <Label>Order</Label>
                    <Input type="number" min={0} value={data.order} onChange={(e) => setData('order', Number(e.target.value))} />
                </div>
            </div>
            <Button type="submit" disabled={processing}>{isEdit ? 'Save' : 'Add Question'}</Button>
        </form>
    );
}

function OptionForm({
    examId,
    questionId,
    option,
    onClose,
}: {
    examId: number;
    questionId: number;
    option?: QuestionOption;
    onClose: () => void;
}) {
    const isEdit = !!option;
    const { data, setData, post, patch, processing, errors } = useForm({
        body: option?.body ?? '',
        is_correct: option?.is_correct ?? false,
        order: option?.order ?? 0,
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        if (isEdit) {
            patch(updateOption({ exam: examId, question: questionId, option: option!.id }).url, { onSuccess: onClose });
        } else {
            post(storeOption({ exam: examId, question: questionId }).url, { onSuccess: onClose });
        }
    }

    return (
        <form onSubmit={submit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
                <Label>Option Text</Label>
                <Input value={data.body} onChange={(e) => setData('body', e.target.value)} />
                {errors.body && <p className="text-destructive text-sm">{errors.body}</p>}
            </div>
            <div className="flex items-center gap-2">
                <Checkbox id="correct" checked={data.is_correct} onCheckedChange={(c) => setData('is_correct', !!c)} />
                <Label htmlFor="correct">This is the correct answer</Label>
            </div>
            <Button type="submit" disabled={processing}>{isEdit ? 'Save' : 'Add Option'}</Button>
        </form>
    );
}

export default function ShowExam({ exam, questions }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Exams', href: index().url },
        { title: exam.title, href: show({ exam: exam.id }).url },
    ];

    const [addQuestionOpen, setAddQuestionOpen] = useState(false);
    const [editQuestion, setEditQuestion] = useState<Question | null>(null);
    const [addOptionFor, setAddOptionFor] = useState<number | null>(null);
    const [editOption, setEditOption] = useState<QuestionOption | null>(null);
    const [editOptionQuestion, setEditOptionQuestion] = useState<number | null>(null);

    function handleDeleteQuestion(question: Question) {
        if (confirm('Delete this question?')) {
            router.delete(destroyQuestion({ exam: exam.id, question: question.id }).url);
        }
    }

    function handleDeleteOption(question: Question, option: QuestionOption) {
        if (confirm('Delete this option?')) {
            router.delete(destroyOption({ exam: exam.id, question: question.id, option: option.id }).url);
        }
    }

    function togglePublish() {
        if (exam.published) {
            router.post(unpublish({ exam: exam.id }).url);
        } else {
            router.post(publish({ exam: exam.id }).url);
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={exam.title} />
            <div className="flex flex-col gap-6 p-6">
                {/* Exam header */}
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">{exam.title}</h1>
                        <p className="text-muted-foreground mt-1 text-sm">
                            {exam.subject?.name} · {exam.classroom?.name} · {exam.duration_minutes} min · {questions.length} questions
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link href={`/lecturer/exams/${exam.id}/edit`}>
                                <Pencil className="mr-1.5 h-4 w-4" /> Edit
                            </Link>
                        </Button>
                        <Button variant={exam.published ? 'secondary' : 'default'} onClick={togglePublish}>
                            {exam.published ? <><EyeOff className="mr-1.5 h-4 w-4" /> Unpublish</> : <><Eye className="mr-1.5 h-4 w-4" /> Publish</>}
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href={`/lecturer/exams/${exam.id}/results`}>Results</Link>
                        </Button>
                    </div>
                </div>

                <Separator />

                {/* Questions */}
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold">Questions</h2>
                    <Dialog open={addQuestionOpen} onOpenChange={setAddQuestionOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm"><Plus className="mr-1.5 h-4 w-4" /> Add Question</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader><DialogTitle>Add Question</DialogTitle></DialogHeader>
                            <QuestionForm examId={exam.id} onClose={() => setAddQuestionOpen(false)} />
                        </DialogContent>
                    </Dialog>
                </div>

                {questions.length === 0 && (
                    <div className="text-muted-foreground rounded-lg border py-12 text-center text-sm">
                        No questions yet. Add your first question above.
                    </div>
                )}

                <div className="flex flex-col gap-4">
                    {questions.map((q, idx) => (
                        <Card key={q.id}>
                            <CardHeader className="pb-2">
                                <div className="flex items-start gap-3">
                                    <span className="text-muted-foreground mt-0.5 text-sm font-medium">Q{idx + 1}.</span>
                                    <div className="flex-1">
                                        <p className="text-sm">{q.body}</p>
                                        <div className="mt-1.5 flex items-center gap-2">
                                            <Badge variant={q.type === 'mcq' ? 'default' : 'secondary'} className="text-xs">
                                                {q.type === 'mcq' ? 'Multiple Choice' : 'Open Text'}
                                            </Badge>
                                            <span className="text-muted-foreground text-xs">{q.points} pt{q.points !== 1 ? 's' : ''}</span>
                                        </div>
                                    </div>
                                    <div className="flex gap-1">
                                        <Dialog open={editQuestion?.id === q.id} onOpenChange={(o) => !o && setEditQuestion(null)}>
                                            <DialogTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditQuestion(q)}>
                                                    <Pencil className="h-3.5 w-3.5" />
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent>
                                                <DialogHeader><DialogTitle>Edit Question</DialogTitle></DialogHeader>
                                                {editQuestion?.id === q.id && (
                                                    <QuestionForm examId={exam.id} question={q} onClose={() => setEditQuestion(null)} />
                                                )}
                                            </DialogContent>
                                        </Dialog>
                                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDeleteQuestion(q)}>
                                            <Trash2 className="text-destructive h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </div>
                            </CardHeader>

                            {q.type === 'mcq' && (
                                <CardContent>
                                    <div className="flex flex-col gap-1.5 pl-6">
                                        {q.options?.map((opt) => (
                                            <div key={opt.id} className="flex items-center gap-2">
                                                <div className={`h-2 w-2 rounded-full ${opt.is_correct ? 'bg-green-500' : 'bg-muted-foreground'}`} />
                                                <span className={`flex-1 text-sm ${opt.is_correct ? 'font-medium text-green-700 dark:text-green-400' : ''}`}>
                                                    {opt.body}
                                                </span>
                                                <Dialog
                                                    open={editOption?.id === opt.id}
                                                    onOpenChange={(o) => { if (!o) { setEditOption(null); setEditOptionQuestion(null); } }}
                                                >
                                                    <DialogTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => { setEditOption(opt); setEditOptionQuestion(q.id); }}>
                                                            <Pencil className="h-3 w-3" />
                                                        </Button>
                                                    </DialogTrigger>
                                                    <DialogContent>
                                                        <DialogHeader><DialogTitle>Edit Option</DialogTitle></DialogHeader>
                                                        {editOption?.id === opt.id && editOptionQuestion === q.id && (
                                                            <OptionForm examId={exam.id} questionId={q.id} option={opt} onClose={() => { setEditOption(null); setEditOptionQuestion(null); }} />
                                                        )}
                                                    </DialogContent>
                                                </Dialog>
                                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleDeleteOption(q, opt)}>
                                                    <Trash2 className="text-destructive h-3 w-3" />
                                                </Button>
                                            </div>
                                        ))}
                                        <Dialog open={addOptionFor === q.id} onOpenChange={(o) => !o && setAddOptionFor(null)}>
                                            <DialogTrigger asChild>
                                                <Button variant="ghost" size="sm" className="mt-1 h-7 justify-start" onClick={() => setAddOptionFor(q.id)}>
                                                    <Plus className="mr-1 h-3 w-3" /> Add option
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent>
                                                <DialogHeader><DialogTitle>Add Option</DialogTitle></DialogHeader>
                                                <OptionForm examId={exam.id} questionId={q.id} onClose={() => setAddOptionFor(null)} />
                                            </DialogContent>
                                        </Dialog>
                                    </div>
                                </CardContent>
                            )}
                        </Card>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
