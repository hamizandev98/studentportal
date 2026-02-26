import { Head, Link, usePage } from '@inertiajs/react';
import { ClipboardCheck, ClipboardList, GraduationCap, School, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { create as createUser, index as adminUsers } from '@/routes/admin/users';
import { create as createSubject } from '@/routes/admin/subjects';
import { create as createClassroom } from '@/routes/lecturer/classrooms';
import { create as createExam, index as lecturerExams } from '@/routes/lecturer/exams';
import { index as studentExams } from '@/routes/student/exams';
import { index as studentResults } from '@/routes/student/results';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: dashboard().url }];

type AdminStats = {
    total_users: number;
    total_lecturers: number;
    total_students: number;
    total_classrooms: number;
    total_exams: number;
};

type LecturerStats = {
    my_classrooms: number;
    my_exams: number;
    published_exams: number;
    pending_grading: number;
};

type StudentStats = {
    enrolled_classrooms: number;
    available_exams: number;
    completed_exams: number;
    in_progress_exams: number;
};

type Props = {
    stats: AdminStats | LecturerStats | StudentStats;
};

function StatCard({ title, value, icon: Icon, href }: { title: string; value: number; icon: React.ElementType; href?: string }) {
    const content = (
        <Card className={href ? 'hover:bg-muted/50 transition-colors cursor-pointer' : ''}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className="text-muted-foreground h-4 w-4" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
            </CardContent>
        </Card>
    );

    return href ? <Link href={href}>{content}</Link> : content;
}

export default function Dashboard({ stats }: Props) {
    const { auth } = usePage().props as { auth: { user: { roles?: { name: string }[] } } };
    const role = auth.user?.roles?.[0]?.name ?? 'student';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        {role === 'admin' ? 'Admin Dashboard' : role === 'lecturer' ? 'Lecturer Dashboard' : 'Student Dashboard'}
                    </h1>
                    <p className="text-muted-foreground text-sm">Welcome back!</p>
                </div>

                {role === 'admin' && (
                    <>
                        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
                            <StatCard title="Total Users" value={(stats as AdminStats).total_users} icon={Users} href={adminUsers().url} />
                            <StatCard title="Lecturers" value={(stats as AdminStats).total_lecturers} icon={GraduationCap} />
                            <StatCard title="Students" value={(stats as AdminStats).total_students} icon={Users} />
                            <StatCard title="Classrooms" value={(stats as AdminStats).total_classrooms} icon={School} />
                            <StatCard title="Exams" value={(stats as AdminStats).total_exams} icon={ClipboardList} />
                        </div>
                        <div className="flex gap-3">
                            <Link href={createUser().url} className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-md px-4 py-2 text-sm font-medium">
                                + Create User
                            </Link>
                            <Link href={createSubject().url} className="border-input bg-background hover:bg-accent rounded-md border px-4 py-2 text-sm font-medium">
                                + Add Subject
                            </Link>
                        </div>
                    </>
                )}

                {role === 'lecturer' && (
                    <>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <StatCard title="My Classrooms" value={(stats as LecturerStats).my_classrooms} icon={School} />
                            <StatCard title="My Exams" value={(stats as LecturerStats).my_exams} icon={ClipboardList} href={lecturerExams().url} />
                            <StatCard title="Published" value={(stats as LecturerStats).published_exams} icon={ClipboardCheck} />
                            <StatCard title="Pending Grading" value={(stats as LecturerStats).pending_grading} icon={ClipboardList} href={lecturerExams().url} />
                        </div>
                        <div className="flex gap-3">
                            <Link href={createClassroom().url} className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-md px-4 py-2 text-sm font-medium">
                                + New Classroom
                            </Link>
                            <Link href={createExam().url} className="border-input bg-background hover:bg-accent rounded-md border px-4 py-2 text-sm font-medium">
                                + New Exam
                            </Link>
                        </div>
                    </>
                )}

                {role === 'student' && (
                    <>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <StatCard title="Enrolled Classes" value={(stats as StudentStats).enrolled_classrooms} icon={School} />
                            <StatCard title="Available Exams" value={(stats as StudentStats).available_exams} icon={ClipboardList} href={studentExams().url} />
                            <StatCard title="In Progress" value={(stats as StudentStats).in_progress_exams} icon={ClipboardList} href={studentExams().url} />
                            <StatCard title="Completed" value={(stats as StudentStats).completed_exams} icon={ClipboardCheck} href={studentResults().url} />
                        </div>
                        <div className="flex gap-3">
                            <Link href={studentExams().url} className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-md px-4 py-2 text-sm font-medium">
                                View Available Exams
                            </Link>
                            <Link href={studentResults().url} className="border-input bg-background hover:bg-accent rounded-md border px-4 py-2 text-sm font-medium">
                                View My Results
                            </Link>
                        </div>
                    </>
                )}
            </div>
        </AppLayout>
    );
}
