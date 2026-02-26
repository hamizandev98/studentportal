import { Head } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';

type Props = PropsWithChildren<{ title?: string }>;

export default function ExamLayout({ children, title }: Props) {
    return (
        <div className="bg-background min-h-screen">
            {title && <Head title={title} />}
            <main className="mx-auto max-w-4xl px-4 py-6">{children}</main>
        </div>
    );
}
