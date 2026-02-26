import { Head, router, useForm } from '@inertiajs/react';
import { UserMinus, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, Classroom, Subject, User } from '@/types';
import { index, show } from '@/routes/lecturer/classrooms';
import { add as addStudent, remove as removeStudent } from '@/routes/lecturer/classrooms/students';
import { sync as syncSubjects } from '@/routes/lecturer/classrooms/subjects';

type Props = {
    classroom: Classroom;
    students: User[];
    availableStudents: User[];
    allSubjects: Subject[];
};

export default function ShowClassroom({ classroom, students, availableStudents, allSubjects }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Classrooms', href: index().url },
        { title: classroom.name, href: show({ classroom: classroom.id }).url },
    ];

    const [addOpen, setAddOpen] = useState(false);
    const addForm = useForm({ student_id: '' });

    const subjectForm = useForm({
        subject_ids: classroom.subjects?.map((s) => s.id.toString()) ?? [],
    });

    function submitAddStudent(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        addForm.post(addStudent({ classroom: classroom.id }).url, {
            onSuccess: () => setAddOpen(false),
        });
    }

    function handleRemove(student: User) {
        if (confirm(`Remove ${student.name} from this classroom?`)) {
            router.delete(removeStudent({ classroom: classroom.id, student: student.id }).url);
        }
    }

    function toggleSubject(subjectId: number, checked: boolean) {
        const ids = subjectForm.data.subject_ids;
        const updated = checked
            ? [...ids, subjectId.toString()]
            : ids.filter((id) => id !== subjectId.toString());
        subjectForm.setData('subject_ids', updated);
        router.post(syncSubjects({ classroom: classroom.id }).url, { subject_ids: updated }, { preserveScroll: true });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={classroom.name} />
            <div className="flex flex-col gap-6 p-6">
                <h1 className="text-2xl font-bold">{classroom.name}</h1>

                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Students */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-base">Students ({students.length})</CardTitle>
                                <Dialog open={addOpen} onOpenChange={setAddOpen}>
                                    <DialogTrigger asChild>
                                        <Button size="sm" variant="outline">
                                            <UserPlus className="mr-1.5 h-3.5 w-3.5" /> Add Student
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>Add Student</DialogTitle>
                                        </DialogHeader>
                                        <form onSubmit={submitAddStudent} className="flex flex-col gap-4">
                                            <div className="flex flex-col gap-1.5">
                                                <Label>Select Student</Label>
                                                <Select
                                                    value={addForm.data.student_id}
                                                    onValueChange={(v) => addForm.setData('student_id', v)}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Choose a student..." />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {availableStudents.map((s) => (
                                                            <SelectItem key={s.id} value={s.id.toString()}>
                                                                {s.name} ({s.email})
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                {addForm.errors.student_id && (
                                                    <p className="text-destructive text-sm">{addForm.errors.student_id}</p>
                                                )}
                                            </div>
                                            <Button type="submit" disabled={addForm.processing}>Add to Classroom</Button>
                                        </form>
                                    </DialogContent>
                                </Dialog>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {students.length === 0 && (
                                <p className="text-muted-foreground text-sm">No students enrolled yet.</p>
                            )}
                            <div className="flex flex-col gap-2">
                                {students.map((student) => (
                                    <div key={student.id} className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium">{student.name}</p>
                                            <p className="text-muted-foreground text-xs">{student.email}</p>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-7 w-7"
                                            onClick={() => handleRemove(student)}
                                        >
                                            <UserMinus className="text-destructive h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Subjects */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Subjects</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col gap-3">
                                {allSubjects.map((subject) => {
                                    const checked = subjectForm.data.subject_ids.includes(subject.id.toString());
                                    return (
                                        <div key={subject.id} className="flex items-center gap-2">
                                            <Checkbox
                                                id={`sub-${subject.id}`}
                                                checked={checked}
                                                onCheckedChange={(c) => toggleSubject(subject.id, !!c)}
                                            />
                                            <label htmlFor={`sub-${subject.id}`} className="cursor-pointer text-sm">
                                                {subject.name}
                                                <Badge variant="outline" className="ml-2 text-xs">{subject.code}</Badge>
                                            </label>
                                        </div>
                                    );
                                })}
                                {allSubjects.length === 0 && (
                                    <p className="text-muted-foreground text-sm">No subjects available. Ask admin to add subjects.</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
