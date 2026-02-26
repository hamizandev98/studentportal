import { Head, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, Classroom, Exam, Subject } from '@/types';
import { index, update } from '@/routes/lecturer/exams';

type Props = { exam: Exam; classrooms: Classroom[]; subjects: Subject[] };

function toLocalDatetime(iso: string | null) {
    if (!iso) return '';
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function EditExam({ exam, classrooms, subjects }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Exams', href: index().url },
        { title: exam.title, href: '#' },
    ];

    const { data, setData, patch, processing, errors } = useForm({
        title: exam.title,
        description: exam.description ?? '',
        subject_id: exam.subject_id.toString(),
        classroom_id: exam.classroom_id.toString(),
        duration_minutes: exam.duration_minutes,
        start_at: toLocalDatetime(exam.start_at),
        end_at: toLocalDatetime(exam.end_at),
        randomize_questions: exam.randomize_questions,
        published: exam.published,
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        patch(update({ exam: exam.id }).url);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Exam" />
            <div className="mx-auto max-w-2xl p-6">
                <h1 className="mb-6 text-2xl font-bold">Edit Exam</h1>
                <form onSubmit={submit} className="flex flex-col gap-5">
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="title">Title</Label>
                        <Input id="title" value={data.title} onChange={(e) => setData('title', e.target.value)} />
                        {errors.title && <p className="text-destructive text-sm">{errors.title}</p>}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="description">Description</Label>
                        <Textarea id="description" value={data.description} onChange={(e) => setData('description', e.target.value)} rows={3} />
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="flex flex-col gap-1.5">
                            <Label>Subject</Label>
                            <Select value={data.subject_id} onValueChange={(v) => setData('subject_id', v)}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    {subjects.map((s) => <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <Label>Classroom</Label>
                            <Select value={data.classroom_id} onValueChange={(v) => setData('classroom_id', v)}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    {classrooms.map((c) => <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="duration">Duration (minutes)</Label>
                        <Input id="duration" type="number" min={5} max={480} value={data.duration_minutes} onChange={(e) => setData('duration_minutes', Number(e.target.value))} />
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="flex flex-col gap-1.5">
                            <Label>Start Date/Time</Label>
                            <Input type="datetime-local" value={data.start_at} onChange={(e) => setData('start_at', e.target.value)} />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <Label>End Date/Time</Label>
                            <Input type="datetime-local" value={data.end_at} onChange={(e) => setData('end_at', e.target.value)} />
                        </div>
                    </div>

                    <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-2">
                            <Checkbox id="randomize" checked={data.randomize_questions} onCheckedChange={(c) => setData('randomize_questions', !!c)} />
                            <Label htmlFor="randomize">Randomize question order</Label>
                        </div>
                        <div className="flex items-center gap-2">
                            <Checkbox id="published" checked={data.published} onCheckedChange={(c) => setData('published', !!c)} />
                            <Label htmlFor="published">Published</Label>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <Button type="submit" disabled={processing}>Save Changes</Button>
                        <Button type="button" variant="outline" onClick={() => history.back()}>Cancel</Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
