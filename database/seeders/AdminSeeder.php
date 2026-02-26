<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        // Create roles
        $admin    = Role::firstOrCreate(['name' => 'admin',    'guard_name' => 'web']);
        $lecturer = Role::firstOrCreate(['name' => 'lecturer', 'guard_name' => 'web']);
        $student  = Role::firstOrCreate(['name' => 'student',  'guard_name' => 'web']);

        // Create default admin user
        $adminUser = User::firstOrCreate(
            ['email' => 'admin@portal.com'],
            [
                'name'     => 'Admin',
                'password' => bcrypt('password'),
            ]
        );
        $adminUser->assignRole($admin);

        // Create a demo lecturer
        $lecturerUser = User::firstOrCreate(
            ['email' => 'lecturer@portal.com'],
            [
                'name'     => 'Demo Lecturer',
                'password' => bcrypt('password'),
            ]
        );
        $lecturerUser->assignRole($lecturer);

        // Create a demo student
        $studentUser = User::firstOrCreate(
            ['email' => 'student@portal.com'],
            [
                'name'     => 'Demo Student',
                'password' => bcrypt('password'),
            ]
        );
        $studentUser->assignRole($student);

        $this->command->info('Roles and demo accounts created:');
        $this->command->table(
            ['Role', 'Email', 'Password'],
            [
                ['admin',    'admin@portal.com',    'password'],
                ['lecturer', 'lecturer@portal.com', 'password'],
                ['student',  'student@portal.com',  'password'],
            ]
        );
    }
}
