<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\FlightController;
use App\Http\Controllers\AirlineController;
use App\Http\Controllers\SettingController;
use App\Http\Controllers\AssetController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/login', [AuthController::class, 'login']);

// Public API for display
Route::get('/flights', [FlightController::class, 'index']);
Route::get('/flights/stats', [FlightController::class, 'stats']);
Route::get('/flights/{flight}', [FlightController::class, 'show']);
Route::get('/airlines', [AirlineController::class, 'index']);
Route::get('/settings/running-text', [SettingController::class, 'getRunningText']);
Route::get('/settings/airport-info', [SettingController::class, 'getAirportInfo']);
Route::get('/promos', [AssetController::class, 'getPromos']); // Public promos

// Protected routes (require authentication)
Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Flights CRUD
    Route::post('/flights', [FlightController::class, 'store']);
    Route::put('/flights/{flight}', [FlightController::class, 'update']);
    Route::patch('/flights/{flight}/status', [FlightController::class, 'updateStatus']);
    Route::delete('/flights/{flight}', [FlightController::class, 'destroy']);

    // Airlines CRUD
    Route::post('/airlines', [AirlineController::class, 'store']);
    Route::get('/airlines/{airline}', [AirlineController::class, 'show']);
    Route::put('/airlines/{airline}', [AirlineController::class, 'update']);
    Route::delete('/airlines/{airline}', [AirlineController::class, 'destroy']);

    // Settings
    Route::get('/settings', [SettingController::class, 'index']);
    Route::put('/settings', [SettingController::class, 'update']);

    // Assets CRUD
    Route::get('/assets', [AssetController::class, 'index']);
    Route::get('/assets/categories', [AssetController::class, 'categories']);
    Route::post('/assets', [AssetController::class, 'store']);
    Route::put('/assets/{category}/{filename}', [AssetController::class, 'update']);
    Route::delete('/assets/{category}/{filename}', [AssetController::class, 'destroy']);
    Route::post('/assets/categories', [AssetController::class, 'createCategory']);
    Route::delete('/assets/categories/{category}', [AssetController::class, 'deleteCategory']);
});
