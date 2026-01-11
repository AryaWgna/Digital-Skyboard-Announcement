<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    public function index()
    {
        $settings = Setting::all()->pluck('value', 'key');

        return response()->json([
            'success' => true,
            'data' => $settings,
        ]);
    }

    public function show(string $key)
    {
        $setting = Setting::where('key', $key)->first();

        if (!$setting) {
            return response()->json([
                'success' => false,
                'message' => 'Setting not found',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $setting,
        ]);
    }

    public function update(Request $request)
    {
        $validated = $request->validate([
            'settings' => 'required|array',
            'settings.*.key' => 'required|string',
            'settings.*.value' => 'required|string',
        ]);

        foreach ($validated['settings'] as $item) {
            Setting::set($item['key'], $item['value']);
        }

        return response()->json([
            'success' => true,
            'message' => 'Settings updated successfully',
        ]);
    }

    public function getRunningText()
    {
        $runningText = Setting::get('running_text', 'Selamat datang di Bandara Internasional Soekarno-Hatta. Welcome to Soekarno-Hatta International Airport.');

        return response()->json([
            'success' => true,
            'data' => [
                'running_text' => $runningText,
            ],
        ]);
    }

    public function getAirportInfo()
    {
        return response()->json([
            'success' => true,
            'data' => [
                'airport_name' => Setting::get('airport_name', 'Bandara Internasional Soekarno-Hatta'),
                'airport_code' => Setting::get('airport_code', 'CGK'),
                'airport_city' => Setting::get('airport_city', 'Jakarta'),
                'running_text' => Setting::get('running_text', 'Selamat datang di Bandara Internasional Soekarno-Hatta'),
            ],
        ]);
    }
}
