<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::create([
            'name' => 'Admin Sky Board',
            'email' => 'admin@skyboard.com',
            'password' => Hash::make('password123'),
            'role' => 'admin',
            'email_verified_at' => now(),
        ]);

        User::create([
            'name' => 'Operator',
            'email' => 'operator@skyboard.com',
            'password' => Hash::make('password123'),
            'role' => 'operator',
            'email_verified_at' => now(),
        ]);
    }
}
