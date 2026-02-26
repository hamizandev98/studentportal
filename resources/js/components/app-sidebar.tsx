import { usePage } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { BookOpen, ClipboardList, GraduationCap, LayoutGrid, School, Users } from 'lucide-react';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import type { NavItem } from '@/types';
import AppLogo from './app-logo';
import { dashboard } from '@/routes';
import { index as adminUsers } from '@/routes/admin/users';
import { index as adminSubjects } from '@/routes/admin/subjects';
import { index as lecturerClassrooms } from '@/routes/lecturer/classrooms';
import { index as lecturerExams } from '@/routes/lecturer/exams';
import { index as studentExams } from '@/routes/student/exams';
import { index as studentResults } from '@/routes/student/results';

const footerNavItems: NavItem[] = [
    {
        title: 'Documentation',
        href: 'https://laravel.com/docs/starter-kits#react',
        icon: BookOpen,
    },
];

export function AppSidebar() {
    const { auth } = usePage().props as { auth: { user: { roles?: { name: string }[] } } };
    const role = auth.user?.roles?.[0]?.name ?? 'student';

    const adminNavItems: NavItem[] = [
        { title: 'Dashboard', href: dashboard(), icon: LayoutGrid },
        { title: 'Users', href: adminUsers().url, icon: Users },
        { title: 'Subjects', href: adminSubjects().url, icon: GraduationCap },
    ];

    const lecturerNavItems: NavItem[] = [
        { title: 'Dashboard', href: dashboard(), icon: LayoutGrid },
        { title: 'Classrooms', href: lecturerClassrooms().url, icon: School },
        { title: 'Exams', href: lecturerExams().url, icon: ClipboardList },
    ];

    const studentNavItems: NavItem[] = [
        { title: 'Dashboard', href: dashboard(), icon: LayoutGrid },
        { title: 'My Exams', href: studentExams().url, icon: ClipboardList },
        { title: 'My Results', href: studentResults().url, icon: GraduationCap },
    ];

    const mainNavItems =
        role === 'admin' ? adminNavItems : role === 'lecturer' ? lecturerNavItems : studentNavItems;

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
