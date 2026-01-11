<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Flight extends Model
{
    use HasFactory;

    protected $fillable = [
        'flight_number',
        'airline_id',
        'destination_city',
        'destination_code',
        'scheduled_time',
        'estimated_time',
        'gate',
        'terminal',
        'status',
        'remarks',
        'is_international',
    ];

    protected $casts = [
        'scheduled_time' => 'datetime',
        'estimated_time' => 'datetime',
        'is_international' => 'boolean',
    ];

    // Status constants
    const STATUS_ON_TIME = 'on_time';
    const STATUS_DELAYED = 'delayed';
    const STATUS_BOARDING = 'boarding';
    const STATUS_GATE_CLOSED = 'gate_closed';
    const STATUS_DEPARTED = 'departed';
    const STATUS_CANCELLED = 'cancelled';

    public static function getStatuses(): array
    {
        return [
            self::STATUS_ON_TIME => 'On Time',
            self::STATUS_DELAYED => 'Delayed',
            self::STATUS_BOARDING => 'Boarding',
            self::STATUS_GATE_CLOSED => 'Gate Closed',
            self::STATUS_DEPARTED => 'Departed',
            self::STATUS_CANCELLED => 'Cancelled',
        ];
    }

    public function airline()
    {
        return $this->belongsTo(Airline::class);
    }

    public function getStatusLabelAttribute(): string
    {
        return self::getStatuses()[$this->status] ?? $this->status;
    }

    public function getStatusColorAttribute(): string
    {
        return match ($this->status) {
            self::STATUS_ON_TIME => 'green',
            self::STATUS_DELAYED => 'orange',
            self::STATUS_BOARDING => 'blue',
            self::STATUS_GATE_CLOSED => 'yellow',
            self::STATUS_DEPARTED => 'gray',
            self::STATUS_CANCELLED => 'red',
            default => 'gray',
        };
    }
}
