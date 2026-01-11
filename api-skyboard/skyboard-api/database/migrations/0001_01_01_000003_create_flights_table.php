<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('flights', function (Blueprint $table) {
            $table->id();
            $table->string('flight_number', 10);
            $table->foreignId('airline_id')->constrained()->onDelete('cascade');
            $table->string('destination_city', 100);
            $table->string('destination_code', 5);
            $table->datetime('scheduled_time');
            $table->datetime('estimated_time')->nullable();
            $table->string('gate', 10)->nullable();
            $table->string('terminal', 10)->nullable();
            $table->enum('status', ['on_time', 'delayed', 'boarding', 'gate_closed', 'departed', 'cancelled'])->default('on_time');
            $table->string('remarks', 255)->nullable();
            $table->boolean('is_international')->default(false);
            $table->timestamps();

            $table->index(['scheduled_time', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('flights');
    }
};
