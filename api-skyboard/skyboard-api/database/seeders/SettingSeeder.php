<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SettingSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            [
                'key' => 'airport_name',
                'value' => 'Bandara Internasional Soekarno-Hatta',
                'type' => 'text',
                'description' => 'Nama bandara',
            ],
            [
                'key' => 'airport_code',
                'value' => 'CGK',
                'type' => 'text',
                'description' => 'Kode IATA bandara',
            ],
            [
                'key' => 'airport_city',
                'value' => 'Jakarta',
                'type' => 'text',
                'description' => 'Kota bandara',
            ],
            [
                'key' => 'running_text',
                'value' => 'Selamat datang di Bandara Internasional Soekarno-Hatta. Harap perhatikan jadwal keberangkatan Anda. Welcome to Soekarno-Hatta International Airport. Please check your departure schedule.',
                'type' => 'textarea',
                'description' => 'Teks berjalan di bagian bawah display',
            ],
            [
                'key' => 'refresh_interval',
                'value' => '30',
                'type' => 'number',
                'description' => 'Interval refresh data dalam detik',
            ],
            [
                'key' => 'display_language',
                'value' => 'id',
                'type' => 'select',
                'description' => 'Bahasa tampilan (id/en)',
            ],
        ];

        foreach ($settings as $setting) {
            Setting::create($setting);
        }
    }
}
