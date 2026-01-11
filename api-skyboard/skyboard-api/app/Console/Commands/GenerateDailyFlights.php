<?php

namespace App\Console\Commands;

use App\Models\Airline;
use App\Models\Flight;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;

class GenerateDailyFlights extends Command
{
    protected $signature = 'flights:generate-daily {--count=25 : Number of flights to generate}';
    protected $description = 'Generate random flight data for today';

    // Popular destinations
    private array $destinations = [
        'domestic' => [
            ['city' => 'Surabaya', 'code' => 'SUB'],
            ['city' => 'Denpasar', 'code' => 'DPS'],
            ['city' => 'Medan', 'code' => 'KNO'],
            ['city' => 'Makassar', 'code' => 'UPG'],
            ['city' => 'Yogyakarta', 'code' => 'YIA'],
            ['city' => 'Balikpapan', 'code' => 'BPN'],
            ['city' => 'Semarang', 'code' => 'SRG'],
            ['city' => 'Palembang', 'code' => 'PLM'],
            ['city' => 'Manado', 'code' => 'MDC'],
            ['city' => 'Bandung', 'code' => 'BDO'],
            ['city' => 'Lombok', 'code' => 'LOP'],
            ['city' => 'Padang', 'code' => 'PDG'],
        ],
        'international' => [
            ['city' => 'Singapore', 'code' => 'SIN'],
            ['city' => 'Kuala Lumpur', 'code' => 'KUL'],
            ['city' => 'Bangkok', 'code' => 'BKK'],
            ['city' => 'Hong Kong', 'code' => 'HKG'],
            ['city' => 'Tokyo', 'code' => 'NRT'],
            ['city' => 'Seoul', 'code' => 'ICN'],
            ['city' => 'Dubai', 'code' => 'DXB'],
            ['city' => 'Sydney', 'code' => 'SYD'],
        ],
    ];

    private array $gates = ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4', 'C1', 'C2', 'C3', 'D1', 'D2'];
    private array $terminals = ['1', '2', '3'];
    private array $statuses = ['on_time', 'on_time', 'on_time', 'delayed', 'boarding', 'departed'];

    public function handle(): int
    {
        $count = (int) $this->option('count');
        $airlines = Airline::all();

        if ($airlines->isEmpty()) {
            $this->error('No airlines found. Please run AirlineSeeder first.');
            return 1;
        }

        // Delete old flights (older than today)
        $deleted = Flight::whereDate('scheduled_time', '<', Carbon::today())->delete();
        if ($deleted > 0) {
            $this->info("Deleted {$deleted} old flights.");
        }

        // Generate flights for today
        $today = Carbon::today();
        $existingToday = Flight::whereDate('scheduled_time', $today)->count();

        if ($existingToday >= $count) {
            $this->info("Already have {$existingToday} flights for today. Skipping generation.");
            return 0;
        }

        $toGenerate = $count - $existingToday;
        $flights = [];

        for ($i = 0; $i < $toGenerate; $i++) {
            $airline = $airlines->random();
            $isInternational = in_array($airline->code, ['SQ', 'MH', 'CX', 'QR', 'EK', 'TG', 'NH', 'KE']);

            $destType = $isInternational ? 'international' : (rand(0, 10) > 2 ? 'domestic' : 'international');
            $destination = $this->destinations[$destType][array_rand($this->destinations[$destType])];

            // Random time generation strategy for DEMO purpose
            // 50% chance to be within +/- 3 hours of NOW to ensure active statuses
            // 50% chance to be random time in 24 hours
            $now = Carbon::now();

            if (rand(0, 10) < 5) {
                // Active window: Current time +/- 3 hours
                $minutesOffset = rand(-180, 180);
                $scheduledTime = $now->copy()->addMinutes($minutesOffset);
                // Round to nearest 5 minutes
                $minute = $scheduledTime->minute;
                $scheduledTime->minute($minute - ($minute % 5))->second(0);
            } else {
                // Random time 00:00 - 23:55
                $hour = rand(0, 23);
                $minute = rand(0, 11) * 5;
                $scheduledTime = $today->copy()->setTime($hour, $minute);
            }

            // Determine status based on current time
            $now = Carbon::now();
            $status = 'on_time';
            $estimatedTime = null;

            if ($scheduledTime->lt($now->copy()->subHours(1))) {
                // Past flights - mostly departed, some cancelled
                $status = rand(0, 10) > 1 ? 'departed' : 'cancelled';
            } elseif ($scheduledTime->lt($now->copy()->subMinutes(30))) {
                // 30-60 mins ago - departed or boarding
                $pastStatuses = ['departed', 'departed', 'departed', 'boarding', 'gate_closed'];
                $status = $pastStatuses[array_rand($pastStatuses)];
            } elseif ($scheduledTime->lt($now->copy()->addMinutes(30))) {
                // Next 30 mins - active flights with varied status
                $activeStatuses = ['on_time', 'boarding', 'boarding', 'delayed', 'gate_closed'];
                $status = $activeStatuses[array_rand($activeStatuses)];
            } elseif ($scheduledTime->lt($now->copy()->addHours(2))) {
                // 30 mins - 2 hours - some delays
                $upcomingStatuses = ['on_time', 'on_time', 'on_time', 'delayed', 'delayed'];
                $status = $upcomingStatuses[array_rand($upcomingStatuses)];
            } else {
                // Future flights - mostly on_time, some delayed
                $futureStatuses = ['on_time', 'on_time', 'on_time', 'on_time', 'delayed'];
                $status = $futureStatuses[array_rand($futureStatuses)];
            }

            // Add estimated time for delayed flights
            if ($status === 'delayed') {
                $delayMinutes = rand(1, 4) * 15; // 15, 30, 45, or 60 mins delay
                $estimatedTime = $scheduledTime->copy()->addMinutes($delayMinutes);
            }

            $flights[] = [
                'flight_number' => rand(100, 999),
                'airline_id' => $airline->id,
                'destination_city' => $destination['city'],
                'destination_code' => $destination['code'],
                'scheduled_time' => $scheduledTime,
                'estimated_time' => $estimatedTime,
                'gate' => $this->gates[array_rand($this->gates)],
                'terminal' => $isInternational ? '3' : $this->terminals[array_rand($this->terminals)],
                'status' => $status,
                'is_international' => $isInternational || $destType === 'international',
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        Flight::insert($flights);

        $total = Flight::whereDate('scheduled_time', $today)->count();
        $this->info("✅ Generated {$toGenerate} new flights. Total today: {$total}");

        return 0;
    }
}
