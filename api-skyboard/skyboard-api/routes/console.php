<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote')->hourly();

// Generate daily flights at midnight
Schedule::command('flights:generate-daily --count=25')
    ->dailyAt('00:01')
    ->timezone('Asia/Jakarta')
    ->withoutOverlapping()
    ->appendOutputTo(storage_path('logs/daily-flights.log'));

// Also run on startup if no flights exist for today
Schedule::command('flights:generate-daily --count=25')
    ->everyFiveMinutes()
    ->when(function () {
        return \App\Models\Flight::whereDate('scheduled_time', now()->toDateString())->count() < 10;
    })
    ->withoutOverlapping();
