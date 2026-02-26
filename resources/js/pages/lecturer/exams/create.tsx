import { Head, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, Classroom, Subject } from '@/types';
import { index, store } from '@/routes/lecturer/exams';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Exams', href: index().url },
    { title: 'New Exam', href: '#' },
];

type Props = { classrooms: Classroom[]; subjects: Subject[] };

export default function CreateExam({ classrooms, subjects }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        title: '',
        description: '',
        subject_id: '',
        classroom_id: '',
        duration_minutes: 60,
        start_at: '',
        end_at: '',
        randomize_questions: false,
        published: false,
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post(store().url);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="New Exam" />
            <div className="mx-auto max-w-2xl p-6">
                <h1 className="mb-6 text-2xl font-bold">New Exam</h1>
                <form onSubmit={submit} className="flex flex-col gap-5">
                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="title">Title</Label>
                        <Input id="title" value={data.title} onChange={(e) => setData('title', e.target.value)} placeholder="e.g. Midterm Exam" />
                        {errors.title && <p className="text-destructive text-sm">{errors.title}</p>}
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="description">Description (optional)</Label>
                        <Textarea id="description" value={data.description} onChange={(e) => setData('description', e.target.value)} rows={3} />
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="flex flex-col gap-1.5">
                            <Label>Subject</Label>
                            <Select value={data.subject_id} onValueChange={(v) => setData('subject_id', v)}>
                                <SelectTrigger><SelectValue placeholder="Select subject" /></SelectTrigger>
                                <SelectContent>
                                    {subjects.map((s) => <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            {errors.subject_id && <p className="text-destructive text-sm">{errors.subject_id}</p>}
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <Label>Classroom</Label>
                            <Select value={data.classroom_id} onValueChange={(v) => setData('classroom_id', v)}>
                                <SelectTrigger><SelectValue placeholder="Select classroom" /></SelectTrigger>
                                <SelectContent>
                                    {classrooms.map((c) => <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            {errors.classroom_id && <p className="text-destructive text-sm">{errors.classroom_id}</p>}
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label htmlFor="duration">Duration (minutes)</Label>
                        <Input id="duration" type="number" min={5} max={480} value={data.duration_minutes} onChange={(e) => setData('duration_minutes', Number(e.target.value))} />
                        {errors.duration_minutes && <p className="text-destructive text-sm">{errors.duration_minutes}</p>}
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="start_at">Start Date/Time (optional)</Label>
                            <Input id="start_at" type="datetime-local" value={data.start_at} onChange={(e) => setData('start_at', e.target.value)} />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="end_at">End Date/Time (optional)</Label>
                            <Input id="end_at" type="datetime-local" value={data.end_at} onChange={(e) => setData('end_at', e.target.value)} />
                        </div>
                    </div>

                    <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="randomize"
                                checked={data.randomize_questions}
                                onCheckedChange={(c) => setData('randomize_questions', !!c)}
                            />
                            <Label htmlFor="randomize">Randomize question order per student</Label>
                        </div>
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="published"
                                checked={data.published}
                                onCheckedChange={(c) => setData('published', !!c)}
                            />
                            <Label htmlFor="published">Publish immediately</Label>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <Button type="submit" disabled={processing}>Create Exam</Button>
                        <Button type="button" variant="outline" onClick={() => history.back()}>Cancel</Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
