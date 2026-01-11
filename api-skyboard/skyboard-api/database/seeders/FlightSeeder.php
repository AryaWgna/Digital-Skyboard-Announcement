<?php

namespace Database\Seeders;

use App\Models\Flight;
use App\Models\Airline;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class FlightSeeder extends Seeder
{
    public function run(): void
    {
        $today = Carbon::today();

        $flights = [
            // Garuda Indonesia
            ['GA', '101', 'Surabaya', 'SUB', '06:00', 'A1', '2', 'on_time', false],
            ['GA', '302', 'Denpasar', 'DPS', '07:30', 'B2', '2', 'on_time', false],
            ['GA', '410', 'Yogyakarta', 'JOG', '08:15', 'A3', '2', 'boarding', false],
            ['GA', '856', 'Singapore', 'SIN', '09:00', 'C1', '3', 'on_time', true],
            ['GA', '714', 'Kuala Lumpur', 'KUL', '10:30', 'C2', '3', 'delayed', true],

            // Lion Air
            ['JT', '501', 'Medan', 'KNO', '06:30', 'D1', '1', 'departed', false],
            ['JT', '680', 'Makassar', 'UPG', '07:00', 'D2', '1', 'on_time', false],
            ['JT', '312', 'Balikpapan', 'BPN', '08:30', 'D3', '1', 'boarding', false],
            ['JT', '917', 'Pontianak', 'PNK', '09:45', 'D4', '1', 'on_time', false],
            ['JT', '560', 'Palembang', 'PLM', '11:00', 'D5', '1', 'delayed', false],

            // Citilink
            ['QG', '801', 'Semarang', 'SRG', '06:45', 'E1', '1', 'on_time', false],
            ['QG', '940', 'Manado', 'MDC', '08:00', 'E2', '1', 'on_time', false],
            ['QG', '712', 'Lombok', 'LOP', '09:15', 'E3', '1', 'cancelled', false],
            ['QG', '663', 'Surabaya', 'SUB', '10:45', 'E4', '1', 'on_time', false],

            // Batik Air
            ['ID', '6501', 'Denpasar', 'DPS', '07:15', 'B1', '2', 'on_time', false],
            ['ID', '6570', 'Yogyakarta', 'JOG', '08:45', 'B3', '2', 'boarding', false],
            ['ID', '6812', 'Surabaya', 'SUB', '10:00', 'B4', '2', 'on_time', false],
            ['ID', '7055', 'Singapore', 'SIN', '11:30', 'C3', '3', 'gate_closed', true],

            // Singapore Airlines
            ['SQ', '957', 'Singapore', 'SIN', '08:30', 'C5', '3', 'on_time', true],
            ['SQ', '961', 'Singapore', 'SIN', '14:00', 'C6', '3', 'on_time', true],

            // Malaysia Airlines
            ['MH', '711', 'Kuala Lumpur', 'KUL', '09:30', 'C7', '3', 'on_time', true],
            ['MH', '721', 'Kuala Lumpur', 'KUL', '15:30', 'C8', '3', 'on_time', true],

            // Emirates
            ['EK', '358', 'Dubai', 'DXB', '12:45', 'C9', '3', 'on_time', true],

            // Qatar Airways
            ['QR', '956', 'Doha', 'DOH', '13:30', 'C10', '3', 'on_time', true],

            // Thai Airways
            ['TG', '434', 'Bangkok', 'BKK', '11:15', 'C11', '3', 'delayed', true],

            // Cathay Pacific
            ['CX', '776', 'Hong Kong', 'HKG', '14:45', 'C12', '3', 'on_time', true],

            // Sriwijaya Air
            ['SJ', '234', 'Medan', 'KNO', '10:30', 'F1', '1', 'on_time', false],
            ['SJ', '571', 'Padang', 'PDG', '12:00', 'F2', '1', 'on_time', false],

            // Wings Air
            ['IW', '1808', 'Bandung', 'BDO', '07:45', 'G1', '1', 'departed', false],
            ['IW', '1814', 'Pangkal Pinang', 'PGK', '09:00', 'G2', '1', 'on_time', false],
        ];

        foreach ($flights as $index => $flight) {
            $airline = Airline::where('code', $flight[0])->first();
            if ($airline) {
                $scheduledTime = $today->copy()->setTimeFromTimeString($flight[4]);

                Flight::create([
                    'flight_number' => $flight[1],
                    'airline_id' => $airline->id,
                    'destination_city' => $flight[2],
                    'destination_code' => $flight[3],
                    'scheduled_time' => $scheduledTime,
                    'estimated_time' => $flight[7] === 'delayed' ? $scheduledTime->copy()->addMinutes(rand(15, 60)) : $scheduledTime,
                    'gate' => $flight[5],
                    'terminal' => $flight[6],
                    'status' => $flight[7],
                    'is_international' => $flight[8],
                ]);
            }
        }
    }
}
