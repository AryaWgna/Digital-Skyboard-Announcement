<?php

namespace Database\Seeders;

use App\Models\Airline;
use Illuminate\Database\Seeder;

class AirlineSeeder extends Seeder
{
    public function run(): void
    {
        $airlines = [
            [
                'code' => 'GA',
                'name' => 'Garuda Indonesia',
                'logo_url' => '/assets/images/airlines/GA.png',
                'country' => 'Indonesia',
                'is_active' => true,
            ],
            [
                'code' => 'JT',
                'name' => 'Lion Air',
                'logo_url' => '/assets/images/airlines/JT.png',
                'country' => 'Indonesia',
                'is_active' => true,
            ],
            [
                'code' => 'QG',
                'name' => 'Citilink',
                'logo_url' => '/assets/images/airlines/QG.png',
                'country' => 'Indonesia',
                'is_active' => true,
            ],
            [
                'code' => 'ID',
                'name' => 'Batik Air',
                'logo_url' => '/assets/images/airlines/ID.png',
                'country' => 'Indonesia',
                'is_active' => true,
            ],
            [
                'code' => 'SJ',
                'name' => 'Sriwijaya Air',
                'logo_url' => '/assets/images/airlines/SJ.png',
                'country' => 'Indonesia',
                'is_active' => true,
            ],
            [
                'code' => 'IW',
                'name' => 'Wings Air',
                'logo_url' => '/assets/images/airlines/IW.png',
                'country' => 'Indonesia',
                'is_active' => true,
            ],
            [
                'code' => 'SQ',
                'name' => 'Singapore Airlines',
                'logo_url' => '/assets/images/airlines/SQ.png',
                'country' => 'Singapore',
                'is_active' => true,
            ],
            [
                'code' => 'MH',
                'name' => 'Malaysia Airlines',
                'logo_url' => '/assets/images/airlines/MH.png',
                'country' => 'Malaysia',
                'is_active' => true,
            ],
            [
                'code' => 'CX',
                'name' => 'Cathay Pacific',
                'logo_url' => '/assets/images/airlines/CX.png',
                'country' => 'Hong Kong',
                'is_active' => true,
            ],
            [
                'code' => 'QR',
                'name' => 'Qatar Airways',
                'logo_url' => '/assets/images/airlines/QR.png',
                'country' => 'Qatar',
                'is_active' => true,
            ],
            [
                'code' => 'EK',
                'name' => 'Emirates',
                'logo_url' => '/assets/images/airlines/EK.png',
                'country' => 'UAE',
                'is_active' => true,
            ],
            [
                'code' => 'TG',
                'name' => 'Thai Airways',
                'logo_url' => '/assets/images/airlines/TG.png',
                'country' => 'Thailand',
                'is_active' => true,
            ],
        ];

        foreach ($airlines as $airline) {
            Airline::create($airline);
        }
    }
}
